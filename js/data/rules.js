/**
 * Dados de regras: impulsos, papéis, especialidades, equipamento base e círculo.
 */

export const D=[['Vigor',['Mover|correr, desviar, navegar','Atacar|golpear, quebrar, derrubar','Controlar|pilotar, atirar, manusear']],['Astúcia',['Influenciar|convencer, comandar, atrair','Ler|interpretar linguagem corporal, detectar mentira, entender razão','Esconder|esgueirar, distrair, prestidigitar']],['Intuição',['Avaliar|procurar, rastrear, detectar','Focar|inspecionar, analisar, lembrar','Sentir|sintonizar, canalizar, revelar']]];
export const ROLES={Sociável:'Conheço um Cara;Lábia;Calma sob Pressão',Forte:'Atrás de Mim;Surto de Adrenalina;Robustez',Estudioso:'Leitor Ávido;Pesquisador do Oculto;Notas Meticulosas',Furtivo:'Batedor;Eu Já Sabia;Desafio à Morte',Estranho:'Escudos Grandiosos;Deixe que Venham;Ritual'};
export const SP=`Jornalista|Sociável|Acesso Interno;Livro Aberto;Detector de Mentiras;Conferência de Imprensa;Nas Trincheiras;Pesquisa Bem-feita|Reúna declarações;Encontre uma pista;Exponha os poderosos|Credencial de imprensa;Câmera;Equipamento de vigilância
Mágico|Sociável|Ludibriar;Escapista;Padrão Praticado;Percepção Anormal;Prosperar;O Grande Truque|Execute um truque;Detecte uma farsa;Encontre mágicka de verdade|Truque de mágica;Bomba de luz e bomba de fumaça;Arma escondida
Explorador|Forte|Léxico Obscuro;Experiência de Campo;Mente Aguçada;Persistente;Escapar por Pouco;De Novo Não|Estude um artefato;Discuta história;Enfrente um perigo|Ferramentas de escavação;Equipamento de sobrevivência;Materiais de pesquisa
Soldado|Forte|Treinamento Básico;Equipado;Atirador de Elite;Estrategista;Compartimentalização;Trabalho Voluntário|Empregue violência efetiva;Proteja alguém;Aja taticamente|Arma pesada;Explosivos;Armadura corporal (absorva 1 Corpo)
Médico|Estudioso|Tratar Ferimentos;Não Combatente;Dissecação;Reanimação;Cuidados Médicos;Golpe Anatômico|Evite uma luta;Ajude um aliado;Conforte alguém|Equipamento médico;Livro técnico relevante;Credencial médica
Professor|Estudioso|Mente de Aço;Recursos da Universidade;Aprender com Meus Erros;Segurança é Prioridade;Eloquente;Mistura Química|Oriente um aliado;Referencie uma pesquisa;Crie um plano|Materiais de pesquisa;Equipamento laboratorial;Pequena invenção mundana
Criminoso|Furtivo|Malandragem de Rua;Aproveitar;Casca-grossa;Nascido nas Sombras;Manhas do Ofício;Dedos Pegajosos|Faça algo ilegal;Faça um acordo;Enfrente autoridades|Papelada forjada;Equipamento de roubo;Armadura corporal (absorva 1 Corpo)
Detetive|Furtivo|Palácio Mental;Interrogatório;Contra a Parede;Inspeção;Tocaia;Um Passo à Frente|Interrogue uma testemunha;Rastreie um alvo;Revele uma pista|Câmera;Equipamento investigativo;Documentos forjados
Médium|Estranho|Miasma;Entortar Colheres;Leitura Fria;Premonições;Momentos Finais;Comungar|Conecte-se com alguém;Sinta fenômenos;Faça um escândalo|Arma estranha;Ferramentas de adivinhação;Texto ocultista
Ocultista|Estranho|Lâmina Fantasma;Sangue do Pacto;Falar a Língua Deles;Bancar a Isca;Estender Seus Sentidos;Ritual Proibido|Consulte textos arcanos;Colete estranhezas;Aja excentricamente|Texto arcano;Escudo (absorva 1 Sangria);Suprimentos ocultistas`.split('\n').map(l=>{
const[n,r,a,k,e]=l.split('|');return{n,r,a:a.split(';'),k:k.split(';'),e:e.split(';')}});
export const BASE=['Detector de sangria','Arma de mão','Frasco de contenção de sangria'];
