(() => {
  const $ = (id) => document.getElementById(id);
  const recordBtn = $('record-btn');
  const sendBtn = $('send-btn');
  const redoBtn = $('redo-btn');
  const preview = $('preview');
  const status = $('record-status');
  const timer = $('timer');
  const MAX_SECONDS = 180;
  let recorder = null, chunks = [], blob = null, stream = null, startedAt = 0, timerHandle = null, elapsed = 0;
  let supabaseClient = null;

  const configured = () => window.SUPABASE_URL?.startsWith('https://') && window.SUPABASE_ANON_KEY && !window.SUPABASE_URL.includes('COLLER_ICI') && !window.SUPABASE_ANON_KEY.includes('COLLER_ICI');
  const notify = (message, error = false) => {
    status.textContent = message;
    status.classList.toggle('error', error);
  };
  const fmt = (n) => `${String(Math.floor(n / 60)).padStart(2,'0')}:${String(n % 60).padStart(2,'0')}`;
  const setTimer = (n) => { elapsed = n; timer.textContent = `${fmt(n)} / 03:00`; };
  const client = () => {
    if (!configured()) throw new Error('Le livre d’or n’est pas encore relié à son espace de stockage.');
    if (!supabaseClient) supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
    return supabaseClient;
  };
  const supportedType = () => {
    const types = ['audio/webm;codecs=opus','audio/webm','audio/mp4'];
    return types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
  };

  recordBtn.addEventListener('click', async () => {
    if (recorder && recorder.state === 'recording') { recorder.stop(); return; }
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('Ce navigateur ne permet pas l’enregistrement. Essaie avec Safari ou Chrome à jour.');
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = []; blob = null; preview.hidden = true; preview.removeAttribute('src'); sendBtn.disabled = true; redoBtn.hidden = true;
      const type = supportedType();
      recorder = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream);
      recorder.addEventListener('dataavailable', e => { if (e.data?.size) chunks.push(e.data); });
      recorder.addEventListener('stop', () => {
        clearInterval(timerHandle); stream?.getTracks().forEach(t => t.stop());
        blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        preview.src = URL.createObjectURL(blob); preview.hidden = false;
        recordBtn.classList.remove('recording'); recordBtn.setAttribute('aria-label','Recommencer un enregistrement');
        recordBtn.innerHTML = '<span class="record-icon">●</span>';
        sendBtn.disabled = !blob.size; redoBtn.hidden = false;
        notify('Enregistrement terminé. Écoutez-le, puis envoyez-le.');
      });
      recorder.start(500); startedAt = Date.now(); setTimer(0);
      recordBtn.classList.add('recording'); recordBtn.setAttribute('aria-label','Arrêter l’enregistrement');
      recordBtn.innerHTML = '<span class="record-icon">■</span>';
      notify('Enregistrement en cours… Appuyez de nouveau pour terminer.');
      timerHandle = setInterval(() => {
        const seconds = Math.min(MAX_SECONDS, Math.floor((Date.now() - startedAt) / 1000)); setTimer(seconds);
        if (seconds >= MAX_SECONDS && recorder?.state === 'recording') recorder.stop();
      }, 250);
    } catch (e) { notify(e.message || 'Impossible d’accéder au microphone.', true); }
  });

  redoBtn.addEventListener('click', () => {
    blob = null; chunks = []; preview.pause(); preview.removeAttribute('src'); preview.hidden = true;
    sendBtn.disabled = true; redoBtn.hidden = true; setTimer(0);
    recordBtn.classList.remove('recording'); recordBtn.innerHTML = '<span class="record-icon">●</span>';
    notify('Vous pouvez enregistrer un nouveau message.');
  });

  sendBtn.addEventListener('click', async () => {
    if (!blob) return;
    sendBtn.disabled = true; redoBtn.disabled = true; notify('Envoi de votre message… Merci de patienter.');
    try {
      const sb = client();
      const ext = blob.type.includes('mp4') ? 'm4a' : 'webm';
      const path = `${new Date().toISOString().slice(0,10)}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await sb.storage.from('voice-messages').upload(path, blob, { contentType: blob.type, upsert: false });
      if (uploadError) throw uploadError;
      const { error: rowError } = await sb.from('voice_messages').insert({
        guest_name: $('guest-name').value.trim() || null,
        audio_path: path,
        duration_seconds: Math.max(1, Math.min(MAX_SECONDS, elapsed))
      });
      if (rowError) {
        await sb.storage.from('voice-messages').remove([path]);
        throw rowError;
      }
      notify('Votre message a bien été envoyé. Merci pour votre attention !');
      $('guest-name').value = ''; preview.hidden = true; preview.removeAttribute('src'); blob = null; chunks = []; redoBtn.hidden = true; setTimer(0);
      recordBtn.disabled = true; recordBtn.innerHTML = '<span class="record-icon">✓</span>';
    } catch (e) {
      notify(`Envoi impossible : ${e.message || 'erreur inconnue'}. Vérifiez votre connexion et réessayez.`, true);
      sendBtn.disabled = false; redoBtn.disabled = false;
    }
  });
})();
