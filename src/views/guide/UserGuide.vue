<template>
  <AppLayout :show-back="true">
    <div class="user-guide">
      <header class="cover">
        <div class="page">
          <div class="cover-text">
            <div class="eyebrow">Guia per a l'usuari</div>
            <h1>Kangur<span>App</span>
            </h1>
            <p class="lead">Com registrar i fer el seguiment de les sessions de pell amb pell del teu nadó, pas a pas des del mòbil.</p>
            <ol class="toc">
              <li>
                <a href="#s1">Pantalla inicial</a>
              </li>
              <li>
                <a href="#s2">Crear un compte</a>
              </li>
              <li>
                <a href="#s3">Iniciar sessió</a>
              </li>
              <li>
                <a href="#s4">Pantalla principal</a>
              </li>
              <li>
                <a href="#s5">Iniciar pell amb pell</a>
              </li>
              <li>
                <a href="#s6">Historial de sessions</a>
              </li>
              <li>
                <a href="#s7">Configuració de la família</a>
              </li>
              <li>
                <a href="#s8">Tancar sessió</a>
              </li>
            </ol>
          </div>
          <figure class="phone">
            <div class="frame">
              <div class="screen">
                <img src="/guide/01-kangurapp.jpg" alt="KangurApp">
              </div>
            </div>
          </figure>
        </div>
      </header>
      <!-- 1 -->
      <section class="sec" id="s1">
        <div class="page">
          <div class="sec-head">
            <div class="num">1</div>
            <h2>Pantalla inicial</h2>
          </div>
          <p class="intro">Quan obres l'aplicació, veuràs dues opcions principals.</p>
          <div class="row">
            <div class="txt">
              <ol class="steps">
                <li>
                  <span class="btn">Iniciar sessió</span>: si ja tens un compte.</li>
                <li>
                  <span class="btn">Registrar-se</span>: si és la primera vegada que utilitzes l'app.</li>
              </ol>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/02-pantalla-inicial.jpg" alt="Pantalla inicial">
                    <span class="mk" style="left:13.33%;top:62.44%">1</span>
                    <span class="mk" style="left:13.33%;top:72.91%">2</span>
                  </div>
                </div>
                <figcaption>Pantalla inicial</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>
      <!-- 2 -->
      <section class="sec" id="s2">
        <div class="page">
          <div class="sec-head">
            <div class="num">2</div>
            <h2>Crear un compte</h2>
          </div>
          <p class="intro">Si és la primera vegada que utilitzes l'app, prem <span class="btn">Registrar-se</span>. El registre té quatre passos; a la part superior de la pantalla veuràs en quin pas et trobes.</p>
          <div class="row">
            <div class="txt">
              <h3>Pas 1 · Dades de l'usuari</h3>
              <p>Introdueix:</p>
              <ol class="steps">
                <li>Correu electrònic</li>
                <li>Nom complet</li>
                <li>Contrasenya</li>
                <li>Confirmació de la contrasenya</li>
                <li>Prem <span class="btn">Continuar</span>.</li>
              </ol>
              <p>Abans de continuar amb les dades del nadó, verifica el correu amb l'enllaç que rebràs. Revisa el correu brossa si no arriba. A la pantalla de verificació pots reenviar el correu i prémer <span class="btn">Ja he verificat el correu</span>.</p>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/03-pas-1-dades-usuari.jpg" alt="Pas 1 · Dades usuari">
                    <span class="mk" style="left:3.73%;top:43.72%">1</span>
                    <span class="mk" style="left:3.73%;top:51.85%">2</span>
                    <span class="mk" style="left:3.73%;top:59.98%">3</span>
                    <span class="mk" style="left:3.73%;top:68.10%">4</span>
                    <span class="mk" style="left:7.47%;top:79.31%">5</span>
                  </div>
                </div>
                <figcaption>Pas 1 · Dades usuari</figcaption>
              </figure>
            </div>
          </div>
          <div class="row rev">
            <div class="txt">
              <h3>Pas 2 · Dades del nadó</h3>
              <ol class="steps">
                <li>Escriu el nom del nadó.</li>
                <li>Toca les <b>setmanes</b> o els <b>dies</b>: s'obre un selector a la part inferior. Fes lliscar cada columna fins al valor correcte i prem <b>Ok</b>.</li>
                <li>Prem <span class="btn">Continuar</span>.</li>
              </ol>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/04-pas-2-dades-nado.jpg" alt="Pas 2 · Dades nadó">
                    <span class="mk" style="left:16.00%;top:43.72%">1</span>
                    <span class="mk" style="left:49.87%;top:56.03%">2</span>
                    <span class="mk" style="left:7.47%;top:69.33%">3</span>
                  </div>
                </div>
                <figcaption>Pas 2 · Dades nadó</figcaption>
              </figure>
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/05-selector-de-setmanes-i-dies.jpg" alt="Selector de setmanes i dies">
                    <span class="mk" style="left:92.80%;top:70.69%">2</span>
                  </div>
                </div>
                <figcaption>Selector de setmanes i dies</figcaption>
              </figure>
            </div>
          </div>
          <div class="row">
            <div class="txt">
              <h3>Pas 3 · Cangurs</h3>
              <p>Afegeix els familiars que faran les sessions de pell amb pell amb el nadó. Per a cada cangur:</p>
              <ol class="steps">
                <li>Escriu el nom a <i>Afegeix un cangur</i>.</li>
                <li>Toca <i>Parentesc</i>, tria la relació amb el nadó (pare, mare, avi, àvia, tiet…) i prem <b>OK</b>.</li>
                <li>Prem el botó verd de la dreta per afegir-lo a la llista.</li>
              </ol>
              <p>Repeteix-ho per a cada cangur. Si t'has equivocat, prem la paperera per treure'l. Has d'afegir almenys un cangur per poder prémer <span class="btn">Continuar</span>.</p>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/06-triar-el-parentiu.jpg" alt="Triar el parentiu">
                    <span class="mk" style="left:66.67%;top:66.75%">2</span>
                  </div>
                </div>
                <figcaption>Triar el parentiu</figcaption>
              </figure>
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/07-cangurs-afegits.jpg" alt="Cangurs afegits">
                    <span class="mk" style="left:8.00%;top:58.50%">1</span>
                    <span class="mk" style="left:54.67%;top:56.03%">2</span>
                    <span class="mk" style="left:84.80%;top:59.73%">3</span>
                  </div>
                </div>
                <figcaption>Cangurs afegits</figcaption>
              </figure>
            </div>
          </div>
          <div class="row rev">
            <div class="txt">
              <h3>Pas 4 · Preguntes finals</h3>
              <ol class="steps">
                <li>Indica si vas poder fer pell amb pell just després del part o la cesària.</li>
                <li>Si has respost <b>Sí</b>, escriu quants minuts.</li>
                <li>Prem <span class="btn">Finalitzar registre</span>.</li>
              </ol>
              <h3 style="margin-top:22px">Resum del registre</h3>
              <p>Revisa el resum amb el teu nom, el correu, el nadó i els cangurs. Si tot és correcte, prem <span class="btn">Confirmar i finalitzar</span>; si no, <b>Tornar enrere</b>.</p>
              <div class="tip">En acabar el registre, l'app et porta a la pantalla d'inici de sessió. Entra amb el correu i la contrasenya que acabes de crear.</div>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/08-pas-4-preguntes-finals.jpg" alt="Pas 4 · Preguntes finals">
                    <span class="mk" style="left:13.33%;top:53.45%">1</span>
                    <span class="mk" style="left:8.00%;top:68.84%">2</span>
                    <span class="mk" style="left:7.47%;top:81.03%">3</span>
                  </div>
                </div>
                <figcaption>Pas 4 · Preguntes finals</figcaption>
              </figure>
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/09-resum-del-registre.jpg" alt="Resum del registre">
                    <span class="mk" style="left:4.80%;top:48.52%">✓</span>
                  </div>
                </div>
                <figcaption>Resum del registre</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>
      <!-- 3 -->
      <section class="sec" id="s3">
        <div class="page">
          <div class="sec-head">
            <div class="num">3</div>
            <h2>Iniciar sessió</h2>
          </div>
          <p class="intro">Si ja tens un compte, prem <span class="btn">Iniciar sessió</span> a la pantalla inicial.</p>
          <p class="intro">Si el correu encara no està verificat, l'app et demanarà verificar-lo abans de continuar, també si el compte ja existia. Les teves dades es conservaran.</p>
          <div class="row">
            <div class="txt">
              <ol class="steps">
                <li>Introdueix el teu correu electrònic.</li>
                <li>Introdueix la contrasenya.</li>
                <li>Prem <span class="btn">Inicia sessió</span>.</li>
              </ol>
              <h3 style="margin-top:22px">Recuperar la contrasenya</h3>
              <p>Si no recordes la contrasenya, prem <span class="btn">He oblidat la contrasenya</span> (4). A la pantalla <i>Restablir contrasenya</i>:</p>
              <ul class="bul">
                <li>Introdueix el teu correu electrònic.</li>
                <li>Prem <span class="btn">Enviar correu de recuperació</span>.</li>
                <li>Rebràs un correu amb un enllaç per restablir-la.</li>
              </ul>
              <div class="tip">Si no trobes el correu, revisa la carpeta de correu brossa.</div>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/10-iniciar-sessio.jpg" alt="Iniciar sessió">
                    <span class="mk" style="left:3.73%;top:54.19%">1</span>
                    <span class="mk" style="left:3.73%;top:66.26%">2</span>
                    <span class="mk" style="left:6.93%;top:81.90%">3</span>
                    <span class="mk" style="left:6.93%;top:91.75%">4</span>
                  </div>
                </div>
                <figcaption>Iniciar sessió</figcaption>
              </figure>
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/11-restablir-contrasenya.jpg" alt="Restablir contrasenya">
                    <span class="mk" style="left:3.73%;top:25.37%">1</span>
                    <span class="mk" style="left:7.47%;top:33.74%">2</span>
                  </div>
                </div>
                <figcaption>Restablir contrasenya</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>
      <!-- 4 -->
      <section class="sec" id="s4">
        <div class="page">
          <div class="sec-head">
            <div class="num">4</div>
            <h2>Pantalla principal</h2>
          </div>
          <p class="intro">Un cop dins, aquesta és la pantalla des d'on comença tot.</p>
          <div class="row">
            <div class="txt">
              <ol class="steps">
                <li>
                  <b>Historial</b> (icona de tres ratlles, a dalt a la dreta): obre l'historial de sessions. Des d'allà també pots accedir a la configuració de la família i tancar la sessió.</li>
                <li>
                  <span class="btn">Iniciar pell amb pell</span>: obre el cronòmetre per registrar una sessió.</li>
                <li>
                  <span class="btn">Per saber-ne més</span>: obre un document amb més informació sobre el mètode pell amb pell.</li>
              </ol>
              <div class="tip">Si no hi ha cap cangur, afegeix-ne un a la configuració de la família per poder iniciar una sessió.</div>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/12-pantalla-principal.jpg" alt="Pantalla principal">
                    <span class="mk" style="left:86.93%;top:4.31%">1</span>
                    <span class="mk" style="left:6.40%;top:48.52%">2</span>
                    <span class="mk" style="left:26.67%;top:94.09%">3</span>
                  </div>
                </div>
                <figcaption>Pantalla principal</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>
      <!-- 5 -->
      <section class="sec" id="s5">
        <div class="page">
          <div class="sec-head">
            <div class="num">5</div>
            <h2>Iniciar pell amb pell</h2>
          </div>
          <p class="intro">Cronometra cada sessió i indica quin familiar l'ha fet.</p>
          <div class="row">
            <div class="txt">
              <h3>Iniciar i aturar el cronòmetre</h3>
              <ol class="steps">
                <li>Prem <span class="btn">Iniciar</span>. El cronòmetre comença a comptar.</li>
                <li>Quan acabi la sessió, prem <span class="btn">Aturar</span>.</li>
              </ol>
              <div class="tip">Mentre el cronòmetre funciona, apareix un missatge d'ànim a la part inferior de la pantalla.</div>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/13-abans-de-comencar.jpg" alt="Abans de començar">
                    <span class="mk" style="left:16.00%;top:78.08%">1</span>
                  </div>
                </div>
                <figcaption>Abans de començar</figcaption>
              </figure>
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/14-sessio-en-marxa.jpg" alt="Sessió en marxa">
                    <span class="mk" style="left:16.00%;top:75.37%">1</span>
                  </div>
                </div>
                <figcaption>Sessió en marxa</figcaption>
              </figure>
            </div>
          </div>
          <div class="row rev">
            <div class="txt">
              <h3>Registrar la sessió</h3>
              <p>A la pantalla <i>Registrar pell amb pell</i> veuràs la durada de la sessió.</p>
              <ol class="steps">
                <li>Escriu per què has hagut de finalitzar la sessió.</li>
                <li>Selecciona el cangur que ha fet el pell amb pell.</li>
                <li>Prem <span class="btn">Registrar</span>.</li>
              </ol>
              <div class="note">
                <b>Atenció:</b> el botó <b>Registrar</b> no s'activa fins que has escrit un motiu i has triat un cangur.</div>
              <p>Veuràs el missatge <b>Pell amb pell registrat</b> i tornaràs automàticament a la pantalla principal. Si prems <span class="btn">Cancel·lar</span>, la sessió no es desa.</p>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/15-motiu-i-cangur.jpg" alt="Motiu i cangur">
                    <span class="mk" style="left:13.33%;top:47.54%">1</span>
                    <span class="mk" style="left:49.60%;top:62.93%">2</span>
                    <span class="mk" style="left:4.80%;top:94.33%">3</span>
                  </div>
                </div>
                <figcaption>Motiu i cangur</figcaption>
              </figure>
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/16-sessio-desada.jpg" alt="Sessió desada">
                  </div>
                </div>
                <figcaption>Sessió desada</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>
      <!-- 6 -->
      <section class="sec" id="s6">
        <div class="page">
          <div class="sec-head">
            <div class="num">6</div>
            <h2>Historial de sessions</h2>
          </div>
          <p class="intro">Prem la icona de tres ratlles de la pantalla principal (a dalt a la dreta) per obrir l'historial. Les dades s'agrupen per setmanes.</p>
          <div class="row">
            <div class="txt">
              <ol class="steps">
                <li>
                  <span class="btn">Configuració de la família</span> (vegeu l'apartat 7).</li>
                <li>Mode <b>gràfic</b>.</li>
                <li>Mode <b>llista</b>.</li>
                <li>Fletxes per canviar de setmana: <b>‹</b> setmana anterior, <b>›</b> setmana següent.</li>
              </ol>
              <div class="tip">Estira la pantalla cap avall per actualitzar les dades.</div>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/17-historial-mode-grafic.jpg" alt="Historial · mode gràfic">
                    <span class="mk" style="left:3.20%;top:13.30%">1</span>
                    <span class="mk" style="left:61.07%;top:25.62%">2</span>
                    <span class="mk" style="left:80.53%;top:25.62%">3</span>
                    <span class="mk" style="left:5.87%;top:37.68%">4</span>
                  </div>
                </div>
                <figcaption>Historial · mode gràfic</figcaption>
              </figure>
            </div>
          </div>
          <div class="row rev">
            <div class="txt">
              <h3>Mode gràfic</h3>
              <ul class="bul">
                <li>
                  <b>Hores per cangur per dia</b>: temps de pell amb pell de cada cangur, dia a dia, durant la setmana seleccionada.</li>
                <li>
                  <b>Total d'hores per cangur</b>: suma del temps de cada cangur en tota la setmana.</li>
              </ul>
              <p>Cada cangur té un color propi, que s'indica a la llegenda sota el gràfic.</p>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/18-hores-per-dia.jpg" alt="Hores per dia">
                  </div>
                </div>
                <figcaption>Hores per dia</figcaption>
              </figure>
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/19-total-per-cangur.jpg" alt="Total per cangur">
                  </div>
                </div>
                <figcaption>Total per cangur</figcaption>
              </figure>
            </div>
          </div>
          <div class="row">
            <div class="txt">
              <h3>Mode llista</h3>
              <p>Cada sessió de la setmana mostra:</p>
              <ol class="steps">
                <li>El dia i l'hora de la sessió.</li>
                <li>La durada cronometrada.</li>
                <li>El cangur que l'ha fet <b>→</b> el nom del nadó.</li>
                <li>La paperera, per eliminar la sessió.</li>
              </ol>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/20-historial-mode-llista.jpg" alt="Historial · mode llista">
                    <span class="mk" style="left:10.67%;top:53.82%">1</span>
                    <span class="mk" style="left:62.67%;top:53.82%">2</span>
                    <span class="mk" style="left:33.33%;top:59.73%">3</span>
                    <span class="mk" style="left:85.87%;top:57.76%">4</span>
                  </div>
                </div>
                <figcaption>Historial · mode llista</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>
      <!-- 7 -->
      <section class="sec" id="s7">
        <div class="page">
          <div class="sec-head">
            <div class="num">7</div>
            <h2>Configuració de la família</h2>
          </div>
          <p class="intro">A l'historial, prem <span class="btn">Configuració de la família</span> per editar les dades del nadó i dels cangurs.</p>
          <div class="row">
            <div class="txt">
              <h3>Nadó</h3>
              <ol class="steps">
                <li>Nom del nadó.</li>
                <li>Edat en setmanes i dies.</li>
              </ol>
              <h3 style="margin-top:22px">Cangurs</h3>
              <ul class="bul">
                <li>
                  <b>Afegir</b>: escriu el nom (3), tria el parentiu (4) i prem el botó de la dreta.</li>
                <li>
                  <b>Eliminar</b>: prem la paperera al costat del nom.</li>
              </ul>
              <p>Prem <span class="btn">Desar</span> (5) per guardar els canvis.</p>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/21-dades-del-nado.jpg" alt="Dades del nadó">
                    <span class="mk" style="left:20.00%;top:57.02%">1</span>
                    <span class="mk" style="left:41.33%;top:70.07%">2</span>
                  </div>
                </div>
                <figcaption>Dades del nadó</figcaption>
              </figure>
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/22-cangurs.jpg" alt="Cangurs">
                    <span class="mk" style="left:8.00%;top:68.47%">3</span>
                    <span class="mk" style="left:54.67%;top:65.89%">4</span>
                    <span class="mk" style="left:11.20%;top:89.66%">5</span>
                  </div>
                </div>
                <figcaption>Cangurs</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>
      <!-- 8 -->
      <section class="sec" id="s8">
        <div class="page">
          <div class="sec-head">
            <div class="num">8</div>
            <h2>Tancar sessió</h2>
          </div>
          <p class="intro">Per sortir del teu compte:</p>
          <div class="row">
            <div class="txt">
              <ol class="steps">
                <li>Obre l'historial des de la icona de tres ratlles de la pantalla principal.</li>
                <li>Prem la icona de sortida, a la part superior dreta.</li>
                <li>Confirma-ho amb <b>Sí, tancar sessió</b>. Si t'ho has repensat, prem <b>Cancelar</b>.</li>
              </ol>
              <div class="tip">Per tornar a entrar, fes servir <b>Iniciar sessió</b> amb el teu correu i contrasenya.</div>
            </div>
            <div class="shots">
              <figure class="phone">
                <div class="frame">
                  <div class="screen">
                    <img src="/guide/23-confirmar-la-sortida.jpg" alt="Confirmar la sortida">
                    <span class="mk" style="left:86.93%;top:4.31%">2</span>
                    <span class="mk" style="left:18.13%;top:58.00%">3</span>
                  </div>
                </div>
                <figcaption>Confirmar la sortida</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>
      <footer>KangurApp · Guia per a l'usuari</footer>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import AppLayout from '@/components/AppLayout.vue'
</script>

<style scoped>

.user-guide{--teal:#24a89a;--teal-d:#1b7f75;--navy:#1d5e78;--sky:#8ccfe6;--ink:#1f2a30;--muted:#5d6b72;--line:#dfe9e8;--tint:#eef7f6;--warn:#b7791f;--warn-bg:#fff7e6;box-sizing:border-box;width:100%;min-height:100%;color:var(--ink);background:#f6f9f9;line-height:1.55;font-family:Nunito,system-ui,sans-serif;font-size:16px}
.user-guide *,.user-guide *::before,.user-guide *::after{box-sizing:border-box}
.user-guide .page{max-width:980px;margin:0 auto;padding:0 24px}
.user-guide .cover{background:linear-gradient(160deg,#fff 0%,var(--tint) 100%);border-bottom:1px solid var(--line)}
.user-guide .cover .page{display:flex;align-items:center;gap:48px;padding-top:64px;padding-bottom:64px}
.user-guide .cover-text{flex:1;min-width:0}
.user-guide .eyebrow{color:var(--teal);font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:13px}
.user-guide .cover h1{font-size:52px;line-height:1.05;margin:10px 0 16px;color:var(--navy);font-weight:800}
.user-guide .cover h1 span{color:var(--teal)}
.user-guide p.lead{font-size:19px;color:var(--muted);max-width:30em;margin:0 0 28px}
.user-guide .toc{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;counter-reset:t}
.user-guide .toc li{counter-increment:t}
.user-guide .toc a{display:flex;gap:10px;align-items:baseline;color:var(--ink);text-decoration:none;font-weight:700;padding:4px 0;border-bottom:1px dashed var(--line)}
.user-guide .toc a::before{content:counter(t);color:var(--teal);font-weight:800;min-width:1.2em}
.user-guide .toc a:hover{color:var(--teal)}
.user-guide section.sec{padding:56px 0;border-bottom:1px solid var(--line);scroll-margin-top:16px}
.user-guide section.sec:nth-of-type(even){background:#fff}
.user-guide .sec-head{display:flex;align-items:center;gap:14px;margin-bottom:8px}
.user-guide .num{flex:none;width:44px;height:44px;border-radius:50%;background:var(--teal);color:#fff;font-weight:800;font-size:20px;display:grid;place-items:center}
.user-guide h2{font-size:30px;margin:0;color:var(--navy);font-weight:800;line-height:1.15}
.user-guide .intro{color:var(--muted);font-size:17px;margin:4px 0 28px 58px;max-width:38em}
.user-guide h3{font-size:19px;color:var(--teal-d);margin:0 0 8px;font-weight:800}
.user-guide .row{display:flex;gap:40px;align-items:flex-start;margin-bottom:36px}
.user-guide .row:last-child{margin-bottom:0}
.user-guide .row.rev{flex-direction:row-reverse}
.user-guide .txt{flex:1;min-width:0;padding-top:8px}
.user-guide .shots{display:flex;gap:20px;flex:none}
.user-guide ol.steps{list-style:none;margin:0 0 12px;padding:0;counter-reset:s}
.user-guide ol.steps li{counter-increment:s;position:relative;padding:6px 0 6px 40px}
.user-guide ol.steps li::before{content:counter(s);position:absolute;left:0;top:6px;width:26px;height:26px;border-radius:50%;background:#e45d4b;color:#fff;font-size:14px;font-weight:800;display:grid;place-items:center}
.user-guide ul.bul{margin:0 0 12px;padding-left:20px}
.user-guide ul.bul li{margin:4px 0}
.user-guide b,.user-guide strong{font-weight:800}
.user-guide .btn{display:inline-block;padding:0 8px;border-radius:6px;background:var(--tint);color:var(--teal-d);font-weight:800;white-space:nowrap;border:1px solid #cfe7e4}
.user-guide .note{background:var(--warn-bg);border-left:4px solid var(--warn);padding:10px 14px;border-radius:6px;margin:12px 0;font-size:15px}
.user-guide .note b{color:var(--warn)}
.user-guide .tip{background:var(--tint);border-left:4px solid var(--teal);padding:10px 14px;border-radius:6px;margin:12px 0;font-size:15px}
.user-guide figure.phone{margin:0;width:230px;flex:none}
.user-guide .frame{position:relative;border-radius:30px;padding:9px;background:#1f2a30;box-shadow:0 12px 28px rgba(29,94,120,.18)}
.user-guide .screen{position:relative;border-radius:22px;overflow:hidden;aspect-ratio:375/812;background:#fff}
.user-guide .screen img{display:block;width:100%;height:100%;object-fit:cover}
.user-guide .mk{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:#e45d4b;color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center;box-shadow:0 0 0 2px rgba(255,255,255,.95),0 2px 6px rgba(0,0,0,.3)}
.user-guide figcaption{font-size:13px;color:var(--muted);text-align:center;margin-top:10px;font-weight:700}
.user-guide footer{padding:32px 0 48px;color:var(--muted);font-size:13px;text-align:center}
@media screen and (max-width:720px){
 .user-guide .cover .page{flex-direction:column-reverse;gap:24px;padding-top:32px;padding-bottom:32px}
 .user-guide .cover h1{font-size:38px}
 .user-guide .toc{grid-template-columns:1fr}
 .user-guide .row,.user-guide .row.rev{flex-direction:column;align-items:center;gap:20px}
 .user-guide .intro{margin-left:0}
 .user-guide .shots{flex-wrap:wrap;justify-content:center}
 .user-guide figure.phone{width:min(200px,100%)}
}
@media print{
 .user-guide{background:#fff;font-size:11pt}
 .user-guide .page{max-width:none;padding:0}
 .user-guide .cover{background:none;border:none;break-after:page;min-height:262mm;display:flex;align-items:center}
 .user-guide .cover .page{padding:0;gap:36px}
 .user-guide .cover h1{font-size:40pt}
 .user-guide section.sec{padding:0;border:none;break-before:page;background:none!important}
 .user-guide .row{gap:26px;margin-bottom:18px;break-inside:avoid}
 .user-guide figure.phone{width:56mm}
 .user-guide .shots{gap:12px}
 .user-guide .intro{margin-bottom:16px;font-size:12pt}
 .user-guide h2{font-size:22pt}
 .user-guide .frame{box-shadow:none}
 .user-guide .toc a{padding:3px 0}
 .user-guide footer{display:none}
 .user-guide a{color:inherit}
}
</style>
