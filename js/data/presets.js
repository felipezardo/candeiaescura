/**
 * Fichas prontas (valores iniciais por especialidade).
 */

const PRE=`Jornalista|Ler1,Avaliar2,Focar1,Sentir1|Avaliar|Astúcia3
Mágico|Influenciar2,Ler1,Esconder1,Focar1|Influenciar|Astúcia1,Intuição2
Explorador|Mover1,Atacar2,Avaliar1,Focar1|Mover|Vigor3
Soldado|Mover2,Atacar2,Controlar1|Atacar|Vigor1,Intuição2
Médico|Controlar1,Ler1,Avaliar1,Focar2|Ler|Intuição3
Professor|Influenciar1,Avaliar2,Focar2|Focar|Astúcia2,Intuição1
Criminoso|Controlar1,Esconder2,Avaliar1,Focar1|Esconder|Vigor1,Astúcia2
Detetive|Controlar1,Esconder1,Avaliar2,Focar1|Controlar|Vigor2,Astúcia1
Médium|Ler2,Avaliar1,Sentir2|Sentir|Astúcia1,Intuição2
Ocultista|Controlar1,Ler1,Focar1,Sentir2|Focar|Intuição3`;
export const PREM={};
const sp2=s=>s.split(',').map(t=>[t.slice(0,-1),+t.slice(-1)]);
PRE.split('\n').forEach(l=>{const[n,a,g,d]=l.split('|');PREM[n]={a:sp2(a),g,d:sp2(d)}});
