# Come si aggiunge un proverbio ginosino

Procedura da seguire **ogni volta** che arriva un proverbio nuovo (richiesta del proprietario del progetto).

1. **Elenco** (`temi.js`, tema `ginosa`): aggiungere in fondo una voce `["emoji", "dialetto", "traduzione italiana: significato"]`.
   Il numero del proverbio è la sua posizione nell'elenco: **non spostare né togliere voci**, perché il numero è anche il nome del file audio.
   Evitare nel significato le parole che il filtro per i bambini considera da adulti (`SOLO_ADULTI` in `temi.js`), a meno che il proverbio sia davvero da adulti.
2. **Audio** (se c'è la registrazione): `audio/ginosa/NNN.mp3` (mono, ~56 kbps, volume uniforme, senza numero detto all'inizio); poi il numero in `AUDIO_GINOSA` e il lettore in `LETTORI_GINOSA` (in `index.html`).
3. **Traduzioni nelle altre lingue**: aggiungere la voce `NNN: ["traduzione e significato", "detto equivalente"]` in `lang/proverbi-en.js`, `-es.js` (spagnolo argentino), `-de.js`, `-pt.js` (portoghese brasiliano).
   Il «detto equivalente» si mette solo se esiste davvero un proverbio nella lingua con lo stesso senso; altrimenti stringa vuota.
4. **Versione**: aggiornare `VERSION` in `index.html`.
5. **Controllo**: far ascoltare il proverbio e l'audio al proprietario (pagina con lettore e testo) prima di pubblicare, e scrivere sempre una proposta di significato da far rivedere.
