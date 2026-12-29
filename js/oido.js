// Jabruta · micrófono: graba una frase y corta sola cuando te callás. Nada se guarda ni se manda a ningún lado.
(function () {
  const hay = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext) && window.VozPropia && window.VozPropia.hay());
  let act = null;
  // op: { nivel(0..1), max: segundos } → Promise<Float32Array a 16 kHz, o null si no se escuchó nada>
  async function grabar(op) {
    op = op || {}; if (act) act.fin(true);
    const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(); if (ctx.state === "suspended") ctx.resume().catch(() => {});
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { ctx.close().catch(() => {}); throw e; }
    if (ctx.state === "suspended") await ctx.resume().catch(() => {});
    return new Promise((si) => {
      const src = ctx.createMediaStreamSource(st), pr = ctx.createScriptProcessor(2048, 1, 1), mudo = ctx.createGain(), P = []; mudo.gain.value = 0;
      let n = 0, piso = .004, hablo = 0, ult = 0, listo = false; const hz = ctx.sampleRate, max = op.max || 9;
      const fin = (tirar) => {
        if (listo) return; listo = true; act = null; pr.onaudioprocess = null; try { src.disconnect(); pr.disconnect(); mudo.disconnect(); } catch (e) { /* nada */ } st.getTracks().forEach((t) => t.stop()); ctx.close().catch(() => {});
        if (tirar || !hablo) return si(null);
        const y = new Float32Array(n); let o = 0; P.forEach((b) => { y.set(b, o); o += b.length; });
        const a = Math.max(0, Math.floor((hablo - .35) * hz)), z = Math.min(n, Math.ceil((ult + .35) * hz)), k = hz / 16000, r = new Float32Array(Math.floor((z - a) / k)); let mx = .001;
        for (let i = 0; i < r.length; i++) { let q = 0, c = 0; for (let j = Math.floor(a + i * k); j < a + (i + 1) * k && j < z; j++) { q += y[j]; c++; } r[i] = c ? q / c : 0; if (Math.abs(r[i]) > mx) mx = Math.abs(r[i]); }
        for (let i = 0; i < r.length; i++) r[i] *= .5 / mx; si(r);
      };
      pr.onaudioprocess = (e) => {
        const b = new Float32Array(e.inputBuffer.getChannelData(0)); P.push(b); n += b.length; let q = 0; for (let i = 0; i < b.length; i++) q += b[i] * b[i]; const v = Math.sqrt(q / b.length), t = n / hz;
        if (t < .3) piso = Math.max(.002, Math.min(.02, Math.max(piso, v))); else if (v < piso) piso = piso * .9 + v * .1;
        if (v > Math.max(.008, piso * 2.6)) { if (!hablo) hablo = Math.max(.01, t - b.length / hz); ult = t; } if (op.nivel) op.nivel(Math.min(1, v * 9));
        if ((hablo && t - ult > 1) || (!hablo && t > 6) || t > max) fin(false);
      };
      src.connect(pr); pr.connect(mudo); mudo.connect(ctx.destination); act = { fin };
    });
  }
  const parar = () => { if (act) act.fin(false); }, cancelar = () => { if (act) act.fin(true); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelar(); });
  window.Oido = { hay, grabar, parar, cancelar, grabando: () => !!act };
})();
