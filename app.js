(() => {
  const $ = (id) => document.getElementById(id);
  const recordBtn=$('record-btn'), sendBtn=$('send-btn'), redoBtn=$('redo-btn'), preview=$('preview'), status=$('record-status'), timer=$('timer'), toast=$('toast');
  const MAX_SECONDS=180; let recorder=null, stream=null, chunks=[], blob=null, seconds=0, ticker=null, state='idle';
  const configured=()=>window.SUPABASE_URL?.startsWith('https://') && window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.includes('COLLER_ICI');
  const client=()=>window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY);
  function message(text){toast.textContent=text;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3800)}
  function time(n){return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`}
  function updateTimer(){timer.textContent=`${time(seconds)} / 03:00`}
  function stopTracks(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
  function setState(s){state=s;recordBtn.classList.toggle('recording',s==='recording');recordBtn.querySelector('.record-icon').textContent=s==='recording'?'■':'●';recordBtn.setAttribute('aria-label',s==='recording'?'Arrêter l’enregistrement':'Commencer l’enregistrement');sendBtn.disabled=s!=='ready';redoBtn.hidden=s!=='ready';}
  async function start(){
    if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder){message('Ce navigateur ne permet pas l’enregistrement. Essayez avec Safari ou Chrome à jour.');return}
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t));
      recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);chunks=[];seconds=0;updateTimer();
      recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
      recorder.onstop=()=>{blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});preview.src=URL.createObjectURL(blob);preview.hidden=false;stopTracks();status.textContent='Écoutez votre message. Vous pouvez le recommencer ou l’envoyer.';setState('ready')};
      recorder.start();setState('recording');status.textContent='Enregistrement en cours… Appuyez à nouveau pour terminer.';
      ticker=setInterval(()=>{seconds++;updateTimer();if(seconds>=MAX_SECONDS)stop()},1000);
    }catch(e){stopTracks();message(e.name==='NotAllowedError'?'Autorisez l’accès au microphone dans les réglages du navigateur.':'Impossible d’accéder au microphone. Vérifiez les autorisations.');}
  }
  function stop(){if(ticker){clearInterval(ticker);ticker=null}if(recorder&&recorder.state!=='inactive')recorder.stop()}
  recordBtn.addEventListener('click',()=>{if(state==='recording')stop();else if(state==='idle'||state==='ready'){if(state==='ready'){preview.hidden=true;preview.removeAttribute('src');blob=null}start()}});
  redoBtn.addEventListener('click',()=>{preview.pause();preview.hidden=true;preview.removeAttribute('src');blob=null;seconds=0;updateTimer();status.textContent='Prêt pour un nouvel enregistrement.';setState('idle')});
  sendBtn.addEventListener('click',async()=>{
    if(!blob)return;
    if(!configured()){message('Le site doit encore être relié à son espace de stockage. Consultez le guide d’installation.');return}
    sendBtn.disabled=true;status.textContent='Envoi de votre message…';
    try{
      const sb=client();const ext=blob.type.includes('mp4')?'m4a':'webm';const path=`${crypto.randomUUID()}.${ext}`;
      const {error:uploadError}=await sb.storage.from('voice-messages').upload(path,blob,{contentType:blob.type,upsert:false});if(uploadError)throw uploadError;
      const name=$('guest-name').value.trim()||null;
      const {error:insertError}=await sb.from('voice_messages').insert({guest_name:name,audio_path:path,duration_seconds:seconds});
      if(insertError){await sb.storage.from('voice-messages').remove([path]);throw insertError}
      status.textContent='Votre message a bien été envoyé. Merci !';preview.hidden=true;preview.removeAttribute('src');blob=null;$('guest-name').value='';seconds=0;updateTimer();setState('idle');message('Votre message a bien été envoyé. Merci !');
    }catch(e){console.error(e);status.textContent='L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.';sendBtn.disabled=false;message(e.message||'Erreur pendant l’envoi. Réessayez.')}
  });
  updateTimer();setState('idle');
})();
