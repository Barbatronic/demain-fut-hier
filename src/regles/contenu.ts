export type Grandeur='charbon'|'ciel'|'nature'|'empire'|'savoir'
export type Etat=Record<Grandeur,number>
/** Ce qui arrive : effets cachés, modèle 3D et image, suite, acte écrit sur la frise. */
export interface Issue{dit:string,eff:Partial<Etat>,mod:string,suite:string,acte:string,recit?:string}
export interface Forme{nom:string,recit:string,choix:Issue[],si?:Partial<Record<Grandeur,[number,number]>>,sauf?:string[]}
export interface Evenement{id:string,an:number,formes:Forme[]}
export interface Accident{id:string,nom:string,effet:(s:Etat)=>Issue}
export interface Echo{si:string[],nom:string,r:Issue}
export interface But{id:string,num:string,nom:string,v:Partial<Etat>,article:string,texte:string,fin:string[]}
// Grandeurs cachées, de 0 à 10 : c charbon, v ciel, n nature, e empire, s savoir
export const NOMS:Record<string,Grandeur>={c:'charbon',v:'ciel',n:'nature',e:'empire',s:'savoir'}
export const DEPART:Etat={charbon:4,ciel:1,nature:6,empire:5,savoir:3}
const lire=(t:string):Partial<Etat>=>Object.fromEntries(t.split(' ').map(m=>[NOMS[m[0]],+m.slice(1)]))
// Une issue : ce qui se passe, ses effets cachés, le modèle 3D, la suite, l'acte écrit sur la frise
const C=(dit:string,eff:string,mod:string,suite:string,acte:string):Issue=>({dit,eff:lire(eff),mod,suite,acte})
// Une carte montre recit + dit + suite : 35 mots au plus, et tout doit s'y comprendre sans lire les autres cartes.
// Forme : la première dont la condition « si » est vraie a lieu. Chaque partie tire 11 événements sur 17.
export const EVENEMENTS:Evenement[]=[
{id:'mine',an:1805,formes:[
{nom:'Du charbon sous la colline',recit:'Un berger trouve du charbon sous la colline.',choix:[
C('La ville ouvre une mine.','c+2 s+1 n-1','mine','Le charbon coule à flots. Tout le monde veut une machine à vapeur.','Ouverture de la mine'),
C('La ville rebouche le trou.','c-2 n+1 e-1','arbre','Les moutons gardent leur colline. L\'Empereur, qui voulait son charbon, est furieux.','Puits rebouché'),
C('On creuse encore plus profond.','v+2 c+1 s-1','cristal','On trouve un minerai plus léger que l\'air. Les forains en font des ballons.','Découverte du minerai léger')]}]},
{id:'ecole',an:1820,formes:[
{si:{charbon:[0,3]},nom:'L\'hiver sans charbon',recit:'Il gèle et la ville n\'a plus de charbon. Seul l\'atelier de l\'inventrice Odile est chauffé.',choix:[
C('Odile héberge ses voisins.','s+2 e-1 n-1','ecole','Pour s\'occuper, ils apprennent la mécanique. Au printemps, ils ne veulent plus partir.','Hiver à l\'atelier'),
C('Le maire appelle l\'Empereur à l\'aide.','c+3 e+2 s-1','statue','Douze wagons de charbon arrivent, avec un gouverneur. Le charbon s\'épuise, le gouverneur reste.','Arrivée du gouverneur'),
C('On brûle l\'atelier pour se chauffer.','n-1 c+1 v+1 s-2','ruine','Le feu dure trois jours. Odile, écœurée, part construire des ballons ailleurs.','Départ d\'Odile')]},
{nom:'L\'école d\'Odile',recit:'L\'inventrice Odile ouvre une école de mécanique. Tout le monde veut une place.',choix:[
C('Les nobles prennent toutes les places.','e+2 s+1 c+1','statue','Leurs fils dirigent bientôt toutes les usines, au service de l\'Empereur.','École des nobles'),
C('Odile ouvre aussi le soir, pour les ouvriers.','s+2 e-2 c+1','ecole','Ils apprennent à réparer les machines, puis à discuter les ordres.','École pour tous'),
C('Odile vend l\'école à un botaniste.','n+1 v+2 s-1','serre','Il y fait pousser des fruits pleins de gaz. Les fabricants de ballons se les arrachent.','Serre à gaz')]}]},
{id:'course',an:1838,formes:[
{si:{ciel:[3,10]},nom:'Le premier grand vol',recit:'Le pilote Nour veut traverser la mer en ballon.',choix:[
C('Son ballon s\'écrase sur une île.','s+2 v-1 n+1','epave','On retrouve son carnet, plein de cartes et de plantes inconnues. Les savants se régalent.','Naufrage de Nour'),
C('Nour réussit, et l\'Empereur taxe les ballons.','v+2 e+1 n-1','ballon','Tout le monde veut voler quand même. L\'Empereur s\'enrichit.','Taxe sur les ballons'),
C('La ville interdit les ballons, trop dangereux.','v-2 c+2 s+1','train','Leurs constructeurs se mettent au train à vapeur. Grâce à eux, il va deux fois plus vite.','Interdiction des ballons')]},
{nom:'Train contre ballon',recit:'Une course oppose un train à un ballon.',choix:[
C('Le train gagne.','c+2 v+1 n-1','train','On pose des rails partout, et le charbon part en fumée.','Victoire du train'),
C('Le ballon gagne.','v+3 c+1 n-1','ballon','Le lendemain, tout le monde veut son billet pour le ciel.','Victoire du ballon'),
C('Le ballon tombe sur le train.','n+2 e+1 v-1 s-1','epave','L\'Empereur interdit les deux pendant dix ans. L\'herbe pousse sur les rails.','Grand impact')]}]},
{id:'greve',an:1852,formes:[
{si:{charbon:[6,10]},nom:'La grande grève',recit:'Dix mille ouvriers arrêtent les usines. Ils veulent travailler moins de quinze heures par jour.',choix:[
C('L\'Empereur envoie l\'armée.','e+2 v+1 s-1','statue','Les usines rouvrent, avec un soldat derrière chaque machine.','Grève dispersée'),
C('L\'Empereur cède et leur laisse les usines.','c+2 e-2 s+1','barricade','Elles n\'ont jamais autant produit.','Victoire des ouvriers'),
C('Les patrons les remplacent par des automates.','s+2 e-1 c-1','automate','Les automates tombent en panne. Des ingénieurs jurent de faire mieux.','Échec des automates')]},
{nom:'Le moulin de Rose',recit:'L\'inventrice Rose fabrique un petit moulin à vent qui chauffe toute une maison.',choix:[
C('Un marchand de charbon l\'achète et le cache.','c+2 v+1 e+1 n-1','chaudiere','On continue donc à se chauffer au charbon. Rose, riche, s\'offre un atelier de ballons.','Moulin caché'),
C('Rose offre ses plans à tout le monde.','c-3 s+1 e-1','eolienne','Chaque toit a son moulin. Les marchands de charbon ferment boutique.','Moulins pour tous'),
C('Rose le transforme en automate.','s+2 c+1 n-1','automate','Il sait compter, porter et râler. Les usines en commandent des centaines.','Premier automate')]}]},
{id:'expo',an:1868,formes:[
{si:{savoir:[7,10]},nom:'L\'automate joueur d\'échecs',recit:'À l\'Exposition universelle, un automate bat tout le monde aux échecs.',choix:[
C('L\'Empereur en fait son ministre.','e+2 c+1 s+1','statue','Il calcule les impôts sans la moindre erreur. Plus personne n\'y échappe.','Automate ministre'),
C('Le public préfère les cerfs-volants d\'à côté.','v+2 s-1 n+1','ballon','L\'automate prend la poussière, et la mode est au ciel.','Succès des cerfs-volants'),
C('La ville l\'embauche comme jardinier.','n+3 e+1 s-1','arbre','Il plante dix arbres par minute, au centimètre près.','Automate jardinier')]},
{nom:'L\'Exposition universelle',recit:'Le monde entier vient admirer les inventions de la ville. Une seule aura la place d\'honneur.',choix:[
C('On choisit une chaudière géante.','c-2 v+2 s+1','chaudiere','Elle explose la première nuit. Refroidis, les inventeurs se tournent vers les ballons.','Explosion de la chaudière'),
C('On choisit une éolienne.','c-2 s+1 e-1 v+1','eolienne','Trente villes en commandent. Le charbon a pris un coup de vieux.','Succès de l\'éolienne'),
C('On choisit une statue de l\'Empereur.','e+2 n-1 s-1','statue','Elle est si grande qu\'il faut raser un parc pour l\'installer.','Statue de l\'Empereur')]}]},
{id:'foret',an:1884,formes:[
{si:{nature:[7,10]},nom:'La forêt entre en ville',recit:'La forêt pousse si vite que des racines bloquent la gare.',choix:[
C('On coupe les arbres.','n-2 v+2 c-1','souches','Leur bois est très léger. On en fait des nacelles de ballon.','Nacelles en bois'),
C('On laisse les arbres et on déplace la gare.','n+1 s+1 c-1','arbre','Des savants s\'installent dans l\'ancienne gare pour étudier la forêt.','Gare aux arbres'),
C('L\'Empereur rase tout et bâtit une gare géante.','c+1 n-2 e+1','train','Les trains à charbon arrivent par centaines. La gare porte son nom, évidemment.','Nouvelle gare')]},
{nom:'Le dernier bois',recit:'Les usines veulent couper le dernier bois de la ville. Des habitants s\'attachent aux arbres.',choix:[
C('L\'armée les déloge et coupe tout.','c+1 n-2 e-2 s+1','souches','La photo fait le tour du monde. L\'Empereur n\'ose plus sortir.','Fin du dernier bois'),
C('L\'Empereur garde le bois pour chasser.','n+2 e+2 c-1','arbre','Les arbres sont sauvés. Les habitants disent merci, derrière la grille.','Chasse impériale'),
C('On replante les arbres sur les toits.','n+2 v+1 s+1','cabane','Il faut des ballons pour les arroser, mais la vue est superbe.','Forêt sur les toits')]}]},
{id:'attentat',an:1900,formes:[
{si:{empire:[4,10]},nom:'Le gâteau piégé',recit:'Au palais, une servante entend le gâteau de l\'Empereur faire tic-tac.',choix:[
C('Elle donne l\'alerte.','s+2 e-1','horloge','Le pâtissier voulait une école pour ses enfants. L\'Empereur en ouvre cent.','Attentat déjoué'),
C('Elle ne dit rien.','e-4 c+1 v+1','tombe','L\'Empereur explose. Le pays élit un Conseil, qui supprime les taxes sur le charbon et les ballons.','Mort de l\'Empereur'),
C('Elle le jette par la fenêtre, chez les savants d\'à côté.','e+2 s-2','ruine','L\'Empereur est sauvé et la décore. L\'université n\'a plus de toit.','Université détruite')]},
{nom:'Le trône est vide',recit:'L\'Empereur meurt sans héritier. Il faut trouver quelqu\'un.',choix:[
C('Un général s\'assoit sur le trône.','e+3 c+1 n-1','statue','Personne n\'ose lui demander de se lever.','Coup d\'État'),
C('On couronne son jardinier.','n+2 e+1 s-1','fontaine','Il fait planter des arbres partout. Le peuple l\'adore.','Empereur jardinier'),
C('Des ingénieurs prennent les commandes.','s+2 c+2','automate','Ils décident de tout avec des calculs et beaucoup de charbon.','Comité des ingénieurs')]}]},
{id:'port',an:1914,formes:[
{si:{ciel:[5,10]},nom:'Le port des nuages',recit:'Il y a tant de ballons qu\'il faut leur construire un port au-dessus des toits.',choix:[
C('L\'armée le construit.','v+1 e+2 c+1','port','Pour prendre l\'air, il faut maintenant trois tampons et un sourire au soldat.','Port militaire'),
C('Des contrebandiers le construisent.','v+2 e-2 s-1','pirates','Aucun policier n\'ose y monter. Tous les jeunes veulent y travailler.','Port des contrebandiers'),
C('La ville préfère agrandir l\'université.','v-1 s+3','ecole','Les pilotes mécontents s\'en vont. Les étudiants arrivent.','Abandon du port')]},
{nom:'La tour qui penche',recit:'La ville construit la plus haute tour du monde. Elle se met à pencher.',choix:[
C('On la retient avec des câbles et des machines.','s+1 c+2','chantier','Les machines brûlent du charbon jour et nuit. Interdiction de les éteindre.','Tour aux câbles'),
C('On accroche des ballons au sommet.','v+3 e-1','port','Ça marche si bien que des gens accrochent aussi leur maison.','Tour aux ballons'),
C('Elle tombe sur une usine à charbon.','c-2 n+2 e-1','ruine','Par chance, c\'est dimanche. On plante un verger sur les gravats.','Chute de la tour')]}]},
{id:'electr',an:1928,formes:[
{si:{savoir:[5,10]},nom:'La batterie d\'Iris',recit:'L\'inventrice Iris réussit à mettre la foudre en bouteille. Tout le monde veut sa batterie.',choix:[
C('Elle la vend aux mines.','c+3 n-1','mine','Les machines creusent maintenant jour et nuit.','Batterie des mines'),
C('Elle la donne à l\'État.','c-2 v-2 e+2','foudre','Chaque maison a l\'électricité. Mais avec tous ces câbles, les ballons passent mal.','Électricité pour tous'),
C('Elle la branche sur ses plantes vertes.','n+3 s-1 v+1','fleur','Elles atteignent le cinquième étage en une nuit. La batterie est perdue dessous.','Plantes géantes')]},
{nom:'Le cerf-volant d\'Iris',recit:'En plein orage, l\'inventrice Iris veut attraper la foudre avec un cerf-volant.',choix:[
C('La police l\'en empêche.','e+2 s-1','statue','Désormais, il faut une autorisation pour inventer.','Permis d\'inventer'),
C('Elle l\'attrape.','s+3 v+1 c-1','foudre','La ville découvre l\'électricité. Iris découvre la coiffure en pétard.','Cerf-volant d\'Iris'),
C('L\'orage dure un mois et cloue tout au sol.','v-2 n+2','nuage','Les ballons sont en miettes. Les jardins, eux, n\'ont jamais été aussi beaux.','Mois d\'orage')]}]},
{id:'fumee',an:1945,formes:[
{si:{charbon:[7,10]},sauf:['Électricité pour tous'],nom:'L\'année sans soleil',recit:'La fumée du charbon cache le soleil depuis un an.',choix:[
C('L\'État installe de faux soleils dans les rues.','n-2 s+1 e+2','nuage','Les arbres n\'y croient pas et meurent. Les habitants, eux, disent merci.','Faux soleils'),
C('Les habitants éteignent les usines.','c-4 e-2','eolienne','Le ciel revient en une semaine. Le gouvernement n\'a rien pu faire.','Arrêt des usines'),
C('Les riches s\'installent au-dessus des nuages.','v+3 c+1 s-1','port','Leurs maisons volantes crachent encore plus de fumée sur ceux d\'en bas.','Quartiers suspendus')]},
{nom:'L\'été sans fin',recit:'Il fait quarante degrés depuis cinq mois.',choix:[
C('L\'État impose la sieste.','e+2 s-1 c-1','fontaine','Tout le monde dort l\'après-midi. Le gouvernement en profite pour annuler les élections.','Sieste obligatoire'),
C('On plante des arbres dans toutes les rues.','n+3 v-2','arbre','Il fait enfin frais. Mais les ballons ne peuvent plus se poser.','Avenues ombragées'),
C('On monte prendre le frais en ballon.','v+3 e-1','ballon','Beaucoup trouvent la vie meilleure là-haut, loin des impôts.','Été en altitude')]}]},
{id:'guerre',an:1962,formes:[
{si:{empire:[4,10]},nom:'La guerre de l\'heure',recit:'Notre pays et son voisin ne sont pas d\'accord sur l\'heure. Leurs armées se font face.',choix:[
C('On attaque et on gagne.','e+2 c+1 n-2','statue','Il est désormais la même heure partout. La forêt voisine, elle, a brûlé.','Guerre gagnée'),
C('Des horlogers trouvent un accord.','s+3 e-1','horloge','Leur grande horloge calcule l\'heure de chaque ville. Les soldats rentrent chez eux.','Accord des horlogers'),
C('Notre armée arrive en retard.','e-3 v+2 c-1','ruine','La guerre est perdue et le gouvernement tombe. Les ballons militaires deviennent des taxis.','Guerre perdue')]},
{nom:'Mille canons',recit:'La guerre est finie depuis longtemps, mais mille canons encombrent encore la grande place.',choix:[
C('Un colonel propose de les garder.','e+4 s-1','statue','Il les garde si bien qu\'il prend le pouvoir.','Coup du colonel'),
C('On en fait des pots de fleurs.','n+3 c-1','fleur','Ce sont les plus solides du monde. La place devient un jardin.','Canons en fleurs'),
C('Des savants en font des fusées.','s+2 v+2 n-1','foudre','La première touche la Lune. La seconde, le jardin d\'à côté.','Premières fusées')]}]},
{id:'lierre',an:1980,formes:[
{si:{savoir:[6,10]},nom:'Le lierre qui pense',recit:'Des chercheurs ont créé un lierre en métal qui sait calculer. Il recouvre déjà l\'université.',choix:[
C('L\'État le fait arracher.','c+1 e+2 s-2','souches','Par prudence, il fait aussi arracher les chercheurs.','Arrachage du lierre'),
C('On lui demande son avis.','s+2 n+1 e-2','fleur','Il répond juste à tout. On se demande à quoi sert encore le gouvernement.','Dialogue avec le lierre'),
C('On grimpe dessus.','v+2 n+2 s-1','cabane','Il est si solide que l\'on y construit des maisons, à cinquante mètres du sol.','Maisons dans le lierre')]},
{nom:'La grande panne',recit:'Toutes les machines tombent en panne le même jour. Plus personne ne sait les réparer.',choix:[
C('On ressort les vieilles chaudières à charbon.','c+3 e+1 n-1','chaudiere','Elles fument et elles font du bruit, mais elles marchent.','Retour du charbon'),
C('On apprend à s\'en passer.','n+2 c-2 s-1','serre','Chacun cultive son potager. Les usines restent fermées.','Vie sans machines'),
C('Des enfants démontent tout pour comprendre.','s+4 e-1','ecole','Un mois plus tard, tout remarche. On leur confie la ville le mercredi.','Enfants réparateurs')]}]},
{id:'robots',an:2000,formes:[
{si:{savoir:[6,10]},nom:'Le robot candidat',recit:'Un robot se présente aux élections.',choix:[
C('Il est élu maire.','s+2 e-2','automate','Il répond à toutes les lettres et refuse tous les cadeaux. Du jamais-vu.','Robot maire'),
C('Le gouvernement interdit les robots.','e+3 s-2','statue','La police fouille les placards. Les laboratoires ferment.','Robots interdits'),
C('Il perd et devient pilote de ballon.','v+2 c-1 n+1','ballon','Avec lui, les ballons arrivent à l\'heure. On abandonne les trains à charbon.','Robot pilote')]},
{nom:'Le bug de l\'an 2000',recit:'À minuit, toutes les horloges reviennent en 1900.',choix:[
C('On décide de vivre comme en 1900.','c+2 e+1 s-2','horloge','On rallume les chaudières et on ressort les moustaches.','Retour en 1900'),
C('On supprime les horloges.','n+2 c-1 e-1','fleur','On vit au rythme du soleil. Les usines ne savent plus quand ouvrir, et l\'herbe y pousse.','Fin des horloges'),
C('Mille savants cherchent l\'erreur.','s+3','ecole','Ils la trouvent en dix ans. Au passage, ils inventent Internet.','Chasse au bug')]}]},
{id:'eau',an:2020,formes:[
{si:{nature:[6,10]},nom:'Les éléphants sont en ville',recit:'Une tempête a ouvert les cages du zoo. Des éléphants se promènent dans les rues.',choix:[
C('On les laisse s\'installer.','n+3 c-1','arbre','Ils mangent les haies et bloquent les usines. Tout le monde les adore.','Ville aux éléphants'),
C('L\'armée les capture.','e+3 n-2','statue','Les éléphants rentrent au zoo. Les soldats, eux, restent en ville.','Armée en ville'),
C('Ils tirent les tramways.','c-3 s+1','train','Plus besoin de charbon pour se déplacer. Il faut juste beaucoup de foin.','Trams à éléphants')]},
{nom:'Le fleuve déborde',recit:'Le fleuve monte chaque année. Cette fois, les rues basses sont sous l\'eau.',choix:[
C('On accroche les maisons à des ballons.','v+4 n-1','port','La moitié de la ville quitte le sol, avec les rideaux et le chat.','Maisons envolées'),
C('L\'État construit un mur géant.','e+3 c+1 n-1','chantier','La ville est au sec. Pour en sortir, il faut demander la clé.','Mur géant'),
C('On laisse entrer l\'eau.','n+3 c-1','crue','Les usines deviennent des étangs. On va au travail en barque, avec les canards.','Ville aux canards')]}]},
{id:'lune',an:2040,formes:[
{si:{ciel:[5,10]},nom:'L\'ascenseur pour la Lune',recit:'Des ingénieurs tendent un câble entre la ville et la Lune.',choix:[
C('L\'ascenseur fonctionne.','v+3 s+1','port','On passe ses week-ends là-haut. Il n\'y a rien à faire, mais quelle vue.','Week-ends sur la Lune'),
C('Le câble casse.','v-3 n+1','ruine','Il retombe sur le port des ballons. Plus personne ne veut quitter le sol.','Chute du câble'),
C('Les ministres s\'installent sur la Lune.','e+3 v-1','statue','Ils gouvernent de là-haut. Personne ne peut aller se plaindre.','Ministres sur la Lune')]},
{nom:'Un message de l\'espace',recit:'La radio capte un message venu des étoiles.',choix:[
C('Les savants le traduisent.','s+3 v+1','foudre','C\'est la recette d\'un moteur. Personne ne la comprend, mais il marche.','Message traduit'),
C('L\'État le garde secret.','e+3 s-1','horloge','Il annonce juste que c\'est grave, et qu\'il faut lui obéir.','Message secret'),
C('On construit des ballons pour aller répondre.','v+3 e-1','ballon','On ne trouve personne. Mais beaucoup restent vivre là-haut.','Départ vers les étoiles')]}]},
{id:'arbres',an:2062,formes:[
{si:{charbon:[6,10]},nom:'Un an de charbon',recit:'Il reste un an de charbon sous la ville.',choix:[
C('On passe aux éoliennes.','c-4 s+1','eolienne','Il y en a une sur chaque toit. On ferme la dernière mine en fanfare.','Passage au vent'),
C('On va prendre celui du voisin.','c+2 e+2 n-1','statue','L\'armée appelle ça une visite. Elle dure encore.','Mines du voisin'),
C('Le gouvernement n\'en parle à personne.','c-3 e-3','ruine','Un an plus tard, tout s\'arrête. Le gouvernement est déjà parti.','Fin du charbon')]},
{nom:'Parler aux arbres',recit:'Des chercheurs réussissent à parler aux arbres.',choix:[
C('Les arbres demandent de la place.','n+3 c-1','arbre','Ils sont très polis. On leur laisse la moitié des rues et toutes les usines.','Rues aux arbres'),
C('On les branche sur un ordinateur.','s+3 n-2','automate','Ils calculent mieux que les machines, mais ils perdent leurs feuilles.','Arbres branchés'),
C('L\'État leur demande d\'espionner.','e+3 s-1','statue','Plus personne n\'ose parler dans un parc.','Arbres espions')]}]},
{id:'dernier',an:2084,formes:[
{si:{empire:[5,10]},nom:'Le chef immortel',recit:'Le chef de l\'État veut copier son esprit dans une machine pour gouverner toujours.',choix:[
C('La copie fonctionne.','e+3 s+1','statue','Il ne dort plus, ne mange plus et ne prend plus de vacances. Les autres non plus.','Chef immortel'),
C('La machine refuse.','e-4 s+2','automate','Elle a lu ses idées et propose plutôt un vote.','Vote de la machine'),
C('On met la copie dans un ballon.','v+2 e-3','ballon','Quelqu\'un oublie de l\'attacher. Bon voyage, chef.','Chef envolé')]},
{nom:'Fini le travail',recit:'Les machines font tout. Plus personne n\'a besoin de travailler.',choix:[
C('Tout le monde se met au jardinage.','n+3 s-1','serre','La ville disparaît sous les tomates.','Ville potagère'),
C('Tout le monde retourne à l\'école.','s+3 e-1','ecole','À cent ans, on passe encore des examens. Les vieux trichent beaucoup.','École à vie'),
C('On construit des manèges géants.','v+2 c+3 n-1','chantier','Ils marchent au charbon et montent jusqu\'aux nuages.','Manèges géants')]}]},
]
// Le même accident agit autrement selon l'état de la ville
const A=(recit:string,eff:string,mod:string,suite:string,acte:string):Issue=>({recit,...C('',eff,mod,suite,acte)})
export const ACCIDENTS:Accident[]=[
{id:'comete',nom:'La météorite',effet:s=>s.savoir>=6?A('Une météorite tombe sur la grande place.','s+1 v+2','comete','Son métal ne pèse presque rien. On en fait des ballons.','Métal du ciel'):A('Une météorite tombe sur la grande place.','e-3 n+1','comete','Le peuple y voit un signe contre le pouvoir et descend dans la rue.','Colère du peuple')},
{id:'tempete',nom:'La tempête',effet:s=>s.ciel>=5?A('Une tempête souffle pendant trois jours.','v-3 n+1','tempete','La moitié des ballons finit dans les arbres.','Ballons détruits'):A('Une tempête souffle pendant trois jours.','c-2 v+1','tempete','De vieilles cheminées d\'usine s\'envolent. Certains trouvent ça très joli.','Cheminées envolées')},
{id:'crue',nom:'Les pieds dans l\'eau',effet:s=>s.nature>=5?A('Le gouvernement veut construire sur le marais. Ses machines s\'y enfoncent.','n+2 e-1','crue','On ne les a jamais retrouvées. Les grenouilles ont gagné.','Marais sauvé'):A('Le fleuve envahit les usines à charbon.','c-3 v+1','crue','Les ouvriers sont évacués en ballon, et les usines ne rouvrent pas.','Usines noyées')},
{id:'rouille',nom:'La rouille',effet:s=>s.savoir>=6?A('Une étrange rouille dévore les machines.','s+1 c-2','rouille','Des chimistes l\'arrêtent. On en profite pour jeter les vieilles chaudières.','Remède à la rouille'):A('Une étrange rouille dévore les machines.','s-3 n+1','rouille','Personne ne sait l\'arrêter. Les ateliers et les écoles techniques ferment.','Machines perdues')},
{id:'heritier',nom:'L\'héritier',effet:s=>s.empire>=5?A('Un cocher affirme qu\'il est le véritable héritier du trône.','e-3 s+1','heritier','La moitié du pays le croit. Débordé, le pouvoir oublie de censurer les livres.','Querelle de succession'):A('Un prince que l\'on croyait mort revient au pays.','e+4','heritier','Il est beau, il est riche et il veut le trône. On le lui donne.','Retour du prince')},
]
// Conséquences lointaines : deux événements passés en provoquent un troisième, deux ans après le second
export const ECHOS:Echo[]=[
{si:['Découverte du minerai léger','Port militaire'],nom:'Le port descend',r:A('Le port des ballons tient en l\'air grâce au minerai léger de la colline. Ce minerai s\'épuise.','v-3 s+1','cristal','Le port se pose doucement sur la mairie. Les ballons restent au sol.','Descente du port')},
{si:['Découverte du minerai léger','Port des contrebandiers'],nom:'La ruée vers la colline',r:A('Les contrebandiers cherchent le minerai léger, trouvé autrefois sous la colline.','v+1 n-3','cristal','Ils en remplissent leurs ballons. Il ne reste plus de colline.','Colline disparue')},
{si:['Serre à gaz','Électricité pour tous'],nom:'L\'étincelle',r:A('Un câble électrique tombe sur la serre où poussent les fruits à gaz.','n-3 e+1','ruine','Le feu emporte tous les jardins de la ville.','Incendie des serres')},
{si:['École pour tous','Victoire des ouvriers'],nom:'L\'université des usines',r:A('Les ouvriers dirigent les usines, et beaucoup ont suivi les cours du soir.','s+3 c-1','ecole','Ils transforment un entrepôt en université.','Université ouvrière')},
{si:['Puits rebouché','Mort de l\'Empereur'],nom:'Le roi berger',r:A('Il n\'y a plus d\'Empereur. Le peuple se souvient du berger qui avait trouvé du charbon sans l\'exploiter.','e+3 n+1','statue','On couronne son petit-fils. Il règne avec ses moutons.','Roi berger')},
{si:['Grève dispersée','Fin du dernier bois'],nom:'La révolte',r:A('L\'armée a fait taire les grévistes, puis les défenseurs du bois. Ils ont maintenant un ennemi commun.','e-4 v+1','barricade','Ils se posent en ballon dans la cour du palais. L\'Empereur leur cède la moitié du pouvoir.','Palais occupé')},
{si:['Échec des automates','Attentat déjoué'],nom:'Les papiers du palais',r:A('Après un attentat, l\'enquête révèle que le palais cachait des accidents d\'automates.','e-3 s+1','automate','Deux ministres démissionnent.','Scandale au palais')},
{si:['Premier automate','Université détruite'],nom:'L\'école secrète',r:A('L\'université est en ruine. Les automates des usines gardent ses livres dans une cave.','s+4 e-1','automate','La nuit, ils font classe aux habitants.','École des automates')},
{si:['Victoire du ballon','Explosion de la chaudière'],nom:'La peur du ciel',r:A('Une chaudière géante a explosé à l\'Exposition. Or chaque ballon en transporte une petite.','v-3 n+1','epave','Les voyageurs descendent tous au prochain arrêt.','Peur des ballons')},
{si:['Victoire du train','Succès de l\'éolienne'],nom:'Le train à vent',r:A('Le train coûte cher en charbon. Quelqu\'un pose une éolienne sur la locomotive.','c-3 v+1','train','Ça marche très bien, sauf quand il n\'y a pas de vent.','Train à vent')},
{si:['École des nobles','Coup d\'État'],nom:'Les amis du général',r:A('Le général au pouvoir nomme partout ses anciens camarades de l\'école des nobles.','s-3 e+1','statue','Aucun ne sait se servir d\'une machine. Les vrais ingénieurs s\'en vont.','Départ des ingénieurs')},
{si:['Forêt sur les toits','Plantes géantes'],nom:'La ville perchée',r:A('Les plantes géantes s\'enroulent autour des arbres plantés sur les toits.','v+3 e-1','cabane','Des milliers de gens s\'installent dans les branches. Le facteur démissionne.','Ville perchée')},
{si:['Chasse impériale','Arrêt des usines'],nom:'Les cerfs en ville',r:A('Les cerfs de la chasse impériale se sont multipliés. Les usines se sont tues, alors ils viennent voir.','n+3 s-1','arbre','Ils occupent l\'université. Personne n\'ose les déranger.','Cerfs à l\'université')},
{si:['Tour aux ballons','Quartiers suspendus'],nom:'L\'ancre',r:A('Les quartiers suspendus brûlent du charbon pour ne pas dériver.','c-3 v+1','port','Quelqu\'un a l\'idée de les attacher à la grande tour. Il fallait y penser.','Quartiers attachés')},
{si:['Batterie des mines','Faux soleils'],nom:'Le court-circuit',r:A('Les mines et les faux soleils sont branchés sur la même batterie. Elle chauffe.','c-3 s+1','foudre','Un soir, tout saute. Les mines sont fermées pour toujours.','Explosion des mines')},
{si:['Arrivée du gouverneur','Statue de l\'Empereur'],nom:'La facture',r:A('Le gouverneur crée un impôt pour payer la statue géante de l\'Empereur.','e-3 s+1','ruine','Les habitants le chassent, et vendent le nez de la statue.','Départ du gouverneur')},
{si:['Robot maire','Arbres branchés'],nom:'Le grand cerveau',r:A('Le robot maire se branche sur les arbres qui calculent.','s+3 e-2','automate','Il connaît maintenant toutes les réponses. Plus de débats, plus de ministres.','Grand cerveau')},
{si:['Taxe sur les ballons','Automate ministre'],nom:'La taxe automatique',r:A('Beaucoup trichent sur la taxe des ballons. L\'automate ministre s\'en occupe.','e+2 v-2','automate','Il ne dort jamais. Beaucoup préfèrent vendre leur ballon.','Contrôle des ballons')},
{si:['Maisons envolées','Week-ends sur la Lune'],nom:'Le déménagement',r:A('Des maisons volent déjà, accrochées à des ballons. Leurs habitants les attachent à l\'ascenseur de la Lune.','v+3 e-2','port','Ils ne paient plus d\'impôts et ne redescendent que pour le pain.','Quartier lunaire')},
{si:['Robots interdits','Arbres espions'],nom:'Les robots de la forêt',r:A('Les robots interdits vivaient cachés dans la forêt. Les arbres espions les ont vus, et les trouvent sympathiques.','s+3 e-3','automate','Ils font front commun. Le gouvernement négocie avec un chêne.','Alliance de la forêt')},
]
// Les cartes : à quoi la ville de 2100 doit ressembler. Un poids négatif veut dire « le moins possible »
export const BUTS:But[]=[
{id:'vole',num:'XVII',nom:'Les maisons volantes',v:{ciel:.6,savoir:.2,empire:-.2},article:'Tout le monde vit en l\'air.',texte:'Tout le monde vit en l\'air.',fin:['Tout le monde vit au sol.','Quelques maisons volent.','Toute la ville vole.']},
{id:'propre',num:'XIV',nom:'Le dernier charbon',v:{charbon:-.6,nature:.2,savoir:.2},article:'Plus personne ne brûle de charbon.',texte:'Plus personne ne brûle de charbon.',fin:['La ville tourne au charbon.','Il reste quelques cheminées.','Le charbon est au musée.']},
{id:'regne',num:'IV',nom:'Le pouvoir d\'un seul',v:{empire:.6,charbon:.2,savoir:-.2},article:'Un seul chef décide de tout.',texte:'Un seul chef décide de tout.',fin:['Plus personne n\'écoute le chef.','Le chef commande, le peuple râle.','Le chef décide de tout.']},
{id:'libre',num:'XI',nom:'Le trône vide',v:{empire:-.6,savoir:.2,ciel:.2},article:'Plus personne ne commande.',texte:'Plus personne ne commande.',fin:['Le chef est toujours là.','Le chef demande parfois l\'avis du peuple.','Le trône est vide.']},
{id:'jungle',num:'XXI',nom:'La ville verte',v:{nature:.6,charbon:-.2,ciel:-.2},article:'La forêt a envahi la ville.',texte:'La forêt a envahi la ville.',fin:['Il reste trois arbres.','La ville a de beaux parcs.','La ville est une forêt.']},
{id:'genie',num:'I',nom:'Les machines pensent',v:{savoir:.6,charbon:.2,nature:-.2},article:'Les machines dirigent la ville.',texte:'Les machines dirigent la ville.',fin:['Les machines servent surtout à moudre le café.','Les machines donnent leur avis.','Les machines dirigent la ville.']},
]
export const CHAPITRES:[number,string][]=[[1800,'Le charbon'],[1850,'La vapeur'],[1900,'L\'électricité'],[1950,'Les machines'],[2000,'Le futur']]
export const MISSION={
accueil:(p:{fin:number})=>`Nous sommes en ${p.fin}. Tu voyages dans le temps pour changer le passé de ta ville. Ton gouvernement défend une politique, résumée par les trois doctrines ci-dessous.`,
tirage:'Retourne les trois cartes pour les découvrir.',
suite:()=>'Ta ville en est encore loin. Regarde son histoire, puis retourne dans le passé pour la changer.',
verdicts:<[number,string][]>[[85,'Mission réussie ! Le parti est fier de toi.'],[60,'Presque ! Le parti espérait un peu mieux.'],[0,'Mission échouée. Le parti est très déçu.']]}
// Le récit complet de chaque acte, pour qui veut tout lire (bouton « En détail »). Il complète la carte courte, il ne la remplace pas.
export const DETAILS:Record<string,string>={
"Ouverture de la mine":"Le berger creusait un puits pour ses bêtes. Il remonte un seau noir de charbon et le vend au forgeron. Six mois plus tard, trois cents mineurs travaillent sous la colline. Une pompe à vapeur évacue l'eau des galeries, et les curieux viennent de loin pour la regarder tourner.",
"Puits rebouché":"Les éleveurs refusent que l'on creuse sous leurs pâturages. Une nuit, toute la ville vient les aider à reboucher le puits et y remet les moutons. Quand les ingénieurs de l'Empereur arrivent, personne ne se souvient de l'endroit exact. L'histoire amuse tout le pays, sauf le palais.",
"Découverte du minerai léger":"À deux cents mètres sous terre, une pierre échappe aux mineurs et monte se coller au plafond. Personne ne sait l'expliquer, et personne ne cherche vraiment. Un forain en achète un sac, le coud dans une toile et fait payer deux sous le tour de ballon.",
"Hiver à l'atelier":"Cinquante familles dorment entre les établis. Odile leur propose de l'aider pour passer le temps. Les enfants apprennent à limer, les parents à souder. En mars, ils ont agrandi l'atelier avec le bois des arbres de la cour. L'Empereur, lui, n'a envoyé aucune aide.",
"Arrivée du gouverneur":"Le maire a écrit une lettre très polie. L'Empereur répond avec douze wagons de charbon et un gouverneur, chargé de surveiller le stock. Celui-ci s'installe à la mairie, rallume toutes les chaudières et ferme l'atelier d'Odile, où l'on discutait trop à son goût.",
"Départ d'Odile":"Les poutres partent d'abord, puis les établis, puis les plans. Quand il n'y a plus rien à brûler, on coupe les arbres de la colline. Odile regarde son atelier disparaître, range ses outils et part travailler chez un fabricant de ballons. Elle n'écrira jamais.",
"École des nobles":"Dès le premier jour, les carrosses bloquent la rue. Les fils des grandes familles occupent les trente places. Ils en sortent tous diplômés et prennent la tête des usines de leurs pères. Toute l'industrie se retrouve entre les mains d'amis de l'Empereur.",
"École pour tous":"Le soir, les ouvriers viennent en bleu de travail et repartent avec des livres. En quelques années, des centaines d'entre eux savent lire un plan. Les usines tournent mieux. Mais quand un contremaître donne un ordre idiot, il y a maintenant quelqu'un pour le lui expliquer.",
"Serre à gaz":"L'école coûtait trop cher. Le botaniste y installe une plante rapportée de voyage, dont les fruits flottent au bout de leur tige. Il doit les cueillir avec un filet. Les fabricants de ballons achètent toute la récolte.",
"Naufrage de Nour":"Nour vole pendant neuf jours. Le dixième, le vent le jette contre une île que personne ne connaissait. Des pêcheurs retrouvent son carnet, mais pas lui. Il y a dessiné les vents, les côtes et quarante plantes. On les cultive aujourd'hui au jardin botanique, sous son nom.",
"Taxe sur les ballons":"Nour revient en héros, avec une barbe et une caisse d'oranges. Tout le monde veut l'imiter. L'Empereur comprend vite l'intérêt de la chose : une pièce par décollage, deux par atterrissage. On coupe des vergers entiers pour faire de la place aux ballons.",
"Interdiction des ballons":"La veille du départ, une nacelle vide tombe sur le marché. Personne n'est blessé, mais une citrouille explose à côté du maire. Il interdit les ballons. Leurs constructeurs, qui savent faire des moteurs légers, vont vendre leur talent au chemin de fer.",
"Victoire du train":"Le ballon mène jusqu'au dernier village, puis le vent tourne. Le train arrive avec une heure d'avance et un mécanicien tout noir de suie. La compagnie de chemin de fer signe le soir même. En deux ans, les rails traversent tous les champs de la région.",
"Victoire du ballon":"Le train s'arrête quatre fois pour laisser passer des vaches. Le ballon, non. Son pilote se pose sur la plage et a le temps de déjeuner avant l'arrivée du train. Le lendemain, la file d'attente pour acheter un billet fait le tour de la gare.",
"Grand impact":"À mi-parcours, le ballon perd de l'altitude. Le train, lui, ne sait pas s'écarter. Il y a douze blessés et une immense toile rouge sur la locomotive. L'Empereur interdit tout pendant dix ans. Les habitants prennent l'habitude de se promener sur les rails, entre les fleurs.",
"Grève dispersée":"L'armée arrive au petit matin. Personne ne tire, et personne n'insiste. Les ouvriers reprennent le travail, un soldat dans le dos. Plusieurs centaines sont renvoyés. Ils retrouvent une place dans les ateliers de ballons, qui n'avaient pas autant de bras.",
"Victoire des ouvriers":"Au bout de six semaines, le palais n'a plus de charbon. L'Empereur cède et confie les usines à ceux qui savent les faire marcher. Ils travaillent dix heures par jour, en deux équipes. La production double, et chaque usine ouvre une petite école.",
"Échec des automates":"On installe deux cents automates en une nuit. Le premier jour, ils travaillent très bien. Le deuxième, ils se vissent les uns aux autres. Les patrons rappellent les ouvriers et acceptent leurs conditions. Un ingénieur rachète les automates au poids et rentre chez lui, ravi.",
"Moulin caché":"Le marchand paie Rose très cher, puis enferme le moulin dans une cave. Il prévient l'Empereur, qui apprécie le geste et lui accorde trois nouvelles mines. Rose comprend trop tard. Elle dépense tout l'argent dans un atelier de ballons, où les marchands ne viennent jamais.",
"Moulins pour tous":"Le marchand de charbon propose une fortune. Rose la refuse et imprime ses plans sur du papier à fromage, distribué au marché. Cinq ans plus tard, on entend les moulins tourner sur chaque toit. Les habitants les réparent eux-mêmes et n'achètent plus rien aux mines.",
"Premier automate":"Rose remarque que les engrenages de son moulin savent compter les tours. Elle leur ajoute des bras, puis des jambes. L'automate porte des caisses, trie des boulons et grince quand il n'est pas d'accord. On construit une usine sur les prés voisins pour en fabriquer d'autres.",
"Automate ministre":"La partie dure onze minutes. L'Empereur, vexé puis séduit, achète l'automate et lui confie les impôts. Il trouve en une semaine tous les oublis des vingt dernières années. Les ingénieurs du palais reçoivent de l'argent pour en construire de plus rapides.",
"Succès des cerfs-volants":"L'automate gagne toutes ses parties devant une salle vide. Dehors, une famille fait voler un cerf-volant de vingt mètres et la foule applaudit. Les commandes pleuvent. Après l'Exposition, on garde le terrain pour les pique-niques et les démonstrations de vol.",
"Automate jardinier":"Le joueur d'échecs s'ennuie, alors la ville lui confie un râteau. Il plante des arbres en échiquier dans tous les quartiers. L'Empereur vient inaugurer chaque parc, avec un discours. L'argent des laboratoires passe en jardinage, et plus personne ne cherche à améliorer l'automate.",
"Explosion de la chaudière":"Elle mesure trente mètres et peut chauffer une ville entière. On l'allume la veille de l'ouverture, pour vérifier. Heureusement, il est trois heures du matin. L'enquête apprend beaucoup de choses sur les métaux. Les industriels, eux, commandent déjà des ballons.",
"Succès de l'éolienne":"Les visiteurs viennent d'abord y chercher un peu d'air frais. Puis on leur montre qu'elle fait tourner toutes les machines de l'Exposition, sans un seul morceau de charbon. Trente maires passent commande avant la fermeture. On essaie même d'en accrocher à des ballons, là où le vent est plus fort.",
"Statue de l'Empereur":"Rien que le nez mesure trois mètres. Les visiteurs se font photographier dessous. Quand l'Exposition ferme, aucun entrepôt n'est assez haut pour la ranger. On rase donc un parc au centre de la ville. Le socle coûte le budget des écoles pour l'année.",
"Nacelles en bois":"Les bûcherons s'étonnent : un tronc entier se porte à deux. Le bois a poussé si vite qu'il ne pèse presque rien. Les fabricants de ballons l'achètent avant même qu'il soit coupé. Voyager par les airs devient moins cher que prendre le train.",
"Gare aux arbres":"Le chef de gare a proposé de couper, puis il a vu les écureuils dans son bureau. On construit une petite gare plus loin. Dans l'ancienne, des botanistes installent leurs lits et leurs microscopes. On vient les voir travailler le dimanche, sur le quai numéro deux.",
"Nouvelle gare":"L'Empereur n'aime pas être en retard. Il fait raser la forêt et trois rues, puis bâtir une gare de quarante quais. L'inauguration dure deux jours. Les trains à charbon arrivent si nombreux qu'il faut un ministre pour gérer les horaires.",
"Fin du dernier bois":"Les soldats détachent les habitants un par un, puis les bûcherons passent. Une photographe a tout vu. Le lendemain, son image est dans les journaux du monde entier. Dans les universités, on ose enfin critiquer l'Empereur.",
"Chasse impériale":"L'Empereur arrive à cheval, regarde les arbres et annonce qu'il les garde. Les usines devront se débrouiller sans ce bois. On pose une grille tout autour. Les habitants écoutent les cerfs depuis la rue et reconnaissent que, pour une fois, l'Empereur a bien fait.",
"Forêt sur les toits":"Un ingénieur calcule que les immeubles peuvent porter un arbre par cheminée. On les déterre un par un, et des ballons les montent. Presque tous survivent. Au printemps, il pleut des feuilles sur les balcons et les merles réveillent la ville entière.",
"Attentat déjoué":"On plonge le gâteau dans la fontaine, et tout le palais retient son souffle. Le coupable est le pâtissier. Il a cinq enfants et aucune école dans son quartier. Les journaux racontent son histoire, et le pays se met de son côté. L'Empereur préfère ouvrir des écoles.",
"Mort de l'Empereur":"Elle dira plus tard qu'elle n'était pas sûre. L'Empereur souffle les bougies, puis il n'y a plus d'Empereur. Pendant des mois, tout le monde veut commander. Le pays finit par élire un Conseil, qui supprime les taxes pour se faire aimer.",
"Université détruite":"La fenêtre donne sur l'université, et l'on est dimanche. Il n'y a pas de blessé, mais il n'y a plus de bibliothèque non plus. L'Empereur décore la servante et promet de reconstruire. Il oublie. Les professeurs cherchent du travail à l'étranger.",
"Coup d'État":"Pendant que les ministres discutent, un général entre dans la salle du trône pour se reposer. Il trouve le fauteuil confortable. Le soir même, il y a un couvre-feu et des soldats dans les usines. Elles tournent désormais jour et nuit, pour l'armée.",
"Empereur jardinier":"Le jardinier connaît tout le monde au palais et n'a jamais fâché personne. On le couronne avec ses bottes. Son premier décret ouvre les jardins au public. Son deuxième en crée cent autres. Les écoles d'ingénieurs attendent toujours le troisième.",
"Comité des ingénieurs":"Ils arrivent avec un tableau noir et une solution pour tout. Chaque rue reçoit un numéro, chaque habitant une fiche. Le comité ouvre un laboratoire par quartier et triple le nombre de chaudières. On vit mieux, à condition d'aimer les mathématiques.",
"Port militaire":"L'armée construit vite et solide. Le port domine tous les toits et reçoit les plus gros ballons du monde. Mais les soldats fouillent les valises, tamponnent les billets et décident qui peut partir. Les amoureux n'ont plus le droit de se dire au revoir sur le quai.",
"Port des contrebandiers":"Ils construisent en six mois, sans plans et sans permis. On y trouve des épices, des perroquets et des passeports de tous les pays. La police attend en bas que quelqu'un veuille bien descendre. Les écoles se vident : là-haut, un porteur gagne le double d'un professeur.",
"Abandon du port":"Le maire compte l'argent et tranche : ce sera l'université. Les compagnies de ballons partent se poser ailleurs. À la place du port, on construit des laboratoires et un immense escalier où les étudiants mangent leur sandwich. Les anciens pilotes trouvent que ça manque de vent.",
"Tour aux câbles":"Quarante câbles et douze machines à vapeur tirent la tour dans le bon sens. Elle tient. Mais si une seule machine s'arrête, elle repart. Une équipe charge donc du charbon jour et nuit, y compris à Noël. Tout en haut, un astronome refuse de redescendre.",
"Tour aux ballons":"On accroche cent ballons au sommet et la tour se redresse. Une voisine demande si l'on peut faire pareil avec son salon. L'année suivante, toute une rue flotte au bout d'une corde. L'État réclame l'impôt sur les terrains. Les habitants demandent : quels terrains ?",
"Chute de la tour":"Elle penche pendant trois semaines, puis choisit un dimanche. L'usine à charbon est vide, et bientôt plate. L'État avait juré que le chantier était sans danger. Il ne reconstruit rien. Les voisins plantent des pommiers sur les gravats, et les pommes sont excellentes.",
"Batterie des mines":"Les mines font la meilleure offre, et Iris a un loyer à payer. Avec sa batterie, les foreuses n'ont plus besoin de dormir. Les galeries passent sous la ville, puis sous la campagne. Le charbon n'a jamais été aussi bon marché, ni les murs aussi fissurés.",
"Électricité pour tous":"L'État pose dix mille kilomètres de câbles. Le soir, les enfants allument et éteignent la lumière jusqu'à la punition. Plusieurs centrales à charbon ferment. Au-dessus des toits, les fils forment une toile d'araignée, et les ballons doivent faire de longs détours.",
"Plantes géantes":"Iris voulait seulement sauver un ficus. Au matin, il a traversé le plafond, puis la rue. Les voisins sortent par les branches. Quelque part au milieu, la batterie fonctionne encore, mais personne ne l'a retrouvée. Les tiges servent à tresser des nacelles.",
"Permis d'inventer":"Deux agents la raccompagnent chez elle, trempée. Les journaux félicitent la police d'avoir évité un drame. Le lendemain, une nouvelle loi demande un formulaire pour chaque expérience. Iris remplit le sien. La réponse arrivera sept ans plus tard : c'est non.",
"Cerf-volant d'Iris":"L'éclair descend le long du fil et allume tous les réverbères du quartier. Iris a les cheveux dressés, mais elle rit. Une usine lui commande aussitôt la même chose en plus grand. Des étudiants arrivent de partout, chacun avec un cerf-volant sous le bras.",
"Mois d'orage":"Le cerf-volant d'Iris s'envole sans elle. Le vent arrache les ballons de leurs amarres et les roule en boule. Pendant un mois, on vit volets fermés. Quand la pluie s'arrête, les tomates ont la taille de ballons, et la ville entière sent l'herbe.",
"Faux soleils":"L'État accroche d'énormes lampes au-dessus des carrefours. On les allume à sept heures et on les éteint à vingt-deux. Les habitants ressortent les chaises longues. Les arbres, eux, perdent leurs feuilles en deux mois. Mais celui qui tient l'interrupteur devient très respecté.",
"Arrêt des usines":"Cela commence par une grand-mère qui veut étendre son linge blanc. Elle s'assoit devant l'usine. Le soir, ils sont dix mille. On éteint les chaudières une par une, et la police regarde ailleurs. Le septième jour, une ombre apparaît par terre : le soleil est revenu.",
"Quartiers suspendus":"D'en haut, les nuages de fumée sont assez jolis. Les familles riches y font monter leurs maisons, puis leurs pianos, puis les meilleurs professeurs. Les chaudières qui tiennent tout cela en l'air tournent sans arrêt. En bas, on allume la lampe à midi.",
"Sieste obligatoire":"De treize à seize heures, tout s'arrête : les usines, les écoles, les tramways. Une sirène signale le début, une autre la fin. C'est la loi la plus populaire du siècle. Personne ne remarque que les élections devaient avoir lieu un mardi, à quatorze heures.",
"Avenues ombragées":"On plante quarante mille arbres en trois mois, avec l'aide des écoles. Quelques années plus tard, on marche à l'ombre d'un bout à l'autre de la ville. Les ballons cherchent où se poser, abîment des branches et reçoivent des amendes. Ils finissent par partir.",
"Été en altitude":"À mille mètres, il fait vingt degrés. On monte pour l'après-midi, puis pour la semaine. Des familles accrochent leurs hamacs entre deux ballons et y passent l'été. En septembre, une partie d'entre elles ne redescend pas. Le percepteur n'a pas d'échelle assez longue.",
"Guerre gagnée":"Notre armée attaque à l'heure du goûter : à la nôtre, pas à la leur. La guerre dure six semaines. Le gouvernement défile sous les applaudissements. La forêt de la frontière, elle, a brûlé, et les usines ont fabriqué assez de canons pour trois autres guerres.",
"Accord des horlogers":"Deux vieux horlogers se retrouvent à la frontière avec une bouteille et une carte du monde. Ils la découpent en tranches, une par heure. Il faut une machine énorme pour calculer le tout. Les généraux signent, un peu déçus, et l'on garde la machine.",
"Guerre perdue":"Notre armée arrive à dix heures précises. La bataille était à neuf. Le gouvernement démissionne dans l'après-midi. Le voisin réclame la moitié de nos mines de charbon et l'obtient. Les pilotes gardent leurs ballons militaires et les repeignent en jaune pour emmener les gens au travail.",
"Coup du colonel":"Mille canons, cela demande de l'entretien. Le colonel obtient des soldats, puis un budget, puis un bureau en face de la mairie. Un matin, tous les canons sont tournés vers les fenêtres du maire. Le colonel demande poliment les clés. Les journaux ne commentent pas.",
"Canons en fleurs":"On les enterre à moitié, gueule en l'air, et l'on y plante des géraniums. Les fonderies, qui espéraient les recycler, n'ont plus rien à fondre et ferment. Les enfants jouent à la guerre au milieu des abeilles. Les visiteurs demandent toujours si c'est chargé.",
"Premières fusées":"Les savants bouchent un canon, le remplissent de poudre et visent la Lune. À la surprise générale, ils la touchent. On construit une base de lancement sur les champs voisins. Les agriculteurs protestent, puis vendent des places assises sur leurs bottes de foin.",
"Arrachage du lierre":"L'État n'aime pas qu'une plante sache compter mieux que lui. Il envoie l'armée avec des sécateurs. Les chercheurs protestent, et l'on ferme leur laboratoire. Le lierre fournissait aussi l'électricité : on rallume une centrale à charbon.",
"Dialogue avec le lierre":"On commence par lui demander l'heure des tramways. Il la donne, avec trois propositions pour faire mieux. Un an après, il gère les transports, les arrosages et les impôts. Il répond aussi aux lettres des enfants. Les ministres viennent le voir le soir, en cachette.",
"Maisons dans le lierre":"Les étudiants y grimpent d'abord pour fumer, puis pour dormir. Des architectes ajoutent des planchers, des ponts et une boulangerie. À force d'être taillé, le lierre oublie comment on calcule. Personne ne s'en plaint : à cette hauteur, on a la vue et des tomates.",
"Retour du charbon":"On les croyait bonnes pour le musée. On les dépoussière, on les remplit et elles démarrent du premier coup. L'État distribue le charbon, donc il décide qui se chauffe. L'air devient gris, mais les ascenseurs remarchent. Au dixième étage, on trouve que cela vaut le coup.",
"Vie sans machines":"La première semaine, on attend. La deuxième, on plante des carottes sur les ronds-points. On redécouvre les bougies, les vélos et ses voisins. Quand un réparateur propose enfin ses services, la ville lui répond qu'elle va y réfléchir. Elle y réfléchit encore.",
"Enfants réparateurs":"Les adultes cherchent la notice. Pendant ce temps, les enfants ont tout démonté dans la cour de l'école. Ils comprennent à quoi sert chaque pièce, en ajoutent quelques-unes et remontent le tout. La ville crée une école de mécanique, où les professeurs ont onze ans.",
"Robot maire":"Il a fait campagne avec une seule promesse : lire les dossiers. Une fois élu, il publie tous les comptes de la ville. Les habitants découvrent ce que coûtaient les dîners. Le gouvernement demande au robot plus de discrétion. Il publie aussi la demande.",
"Robots interdits":"Les sondages lui donnaient quatre-vingts pour cent. Le gouvernement découvre soudain que les robots sont dangereux. La police fouille les maisons, et l'on cache les grille-pain par prudence. Les laboratoires ferment. Quelques robots s'enfuient vers la forêt, la nuit.",
"Robot pilote":"Il perd de dix voix, félicite le vainqueur et cherche un emploi. La compagnie de ballons l'embauche. Il décolle à la seconde près et ne raconte jamais sa vie aux passagers. On ferme la vieille ligne de train, et des fleurs poussent entre les rails.",
"Retour en 1900":"Changer les horloges coûterait trop cher. On change donc l'époque. Les ordinateurs vont à la cave, les chapeaux ressortent, et l'on remet du charbon dans les chaudières. Le gouvernement apprécie : en 1900, on n'avait pas le droit de grève.",
"Fin des horloges":"On décroche toutes les horloges et on les jette dans le fleuve. On se lève avec les oiseaux et l'on mange quand on a faim. Les usines essaient de prévenir leurs ouvriers, sans savoir pour quand. Au bout d'un an, elles sont pleines d'orties.",
"Chasse au bug":"L'erreur tient en une ligne : quelqu'un avait oublié deux chiffres. Pour la trouver, mille savants ont travaillé dix ans dans l'ancienne patinoire. Ils y ont inventé Internet et une très bonne recette de café.",
"Ville aux éléphants":"Le premier s'installe à la fontaine, les autres suivent. On élargit les trottoirs, puis on interdit les camions. Les usines, bloquées par un troupeau endormi, finissent par fermer. Les arbres poussent bien, avec tout cet engrais. Les jardiniers n'en demandaient pas tant.",
"Armée en ville":"L'opération dure deux jours. Il faut des filets, des tanks et beaucoup de cacahuètes. Les parcs sont ravagés. Quand le dernier éléphant est rentré, l'armée explique que l'on n'est jamais trop prudent. Elle installe ses tentes sur les pelouses. Elles y sont toujours.",
"Trams à éléphants":"Un conducteur en panne tente sa chance avec une corde et un sac de pommes. L'éléphant tire le tramway jusqu'au terminus, sans effort. On abandonne les moteurs à charbon. Des ingénieurs étudient l'alimentation idéale : quatre-vingts kilos de foin pour dix kilomètres.",
"Maisons envolées":"Une famille accroche trente ballons à son toit pour sauver ses meubles. La maison s'élève, et le chat regarde par la fenêtre. Le lendemain, tout le quartier l'imite. Quand l'eau redescend, on propose aux habitants de revenir. Ils demandent si c'est obligatoire.",
"Mur géant":"Le mur fait quarante mètres de haut et tout le tour de la ville. Des pompes à vapeur rejettent l'eau de l'autre côté. Il n'y a qu'une porte, et c'est le gouvernement qui a la clé. Il promet de l'ouvrir dès que le temps sera meilleur.",
"Ville aux canards":"On déplace les lits à l'étage et l'on achète des barques. Les usines sont sous l'eau, et des nénuphars poussent dans les cheminées. Au printemps, on compte plus de canards que d'habitants. Les réunions commencent en retard, mais personne n'est pressé.",
"Week-ends sur la Lune":"Le voyage dure six heures, avec un arrêt pour les photos. En haut, il y a un hôtel, un minigolf et un silence étonnant. Les savants y installent un télescope. Le dimanche soir, plus personne n'a envie de rentrer.",
"Chute du câble":"Un boulon lâche. Le câble met une journée entière à retomber, en faisant des boucles. Il écrase le port des ballons, évacué à temps. Les assurances refusent de payer. Les voyageurs se mettent au vélo, et la nature reprend les pistes d'atterrissage.",
"Ministres sur la Lune":"Ils devaient y rester un week-end. Ils s'y trouvent si bien qu'ils font monter leurs bureaux. Les lois arrivent désormais par l'ascenseur, qui leur est réservé. Pour déposer une plainte, il faut prendre l'ascenseur. Pour prendre l'ascenseur, il faut une autorisation.",
"Message traduit":"Il faut trois ans aux savants pour comprendre que c'est un plan de montage. Ils assemblent les pièces dans l'ordre, sans savoir ce qu'ils construisent. Le moteur démarre et soulève le laboratoire de deux mètres. À la dernière ligne du message, il est écrit : « garantie dix ans ».",
"Message secret":"Un ministre écoute le message, seul, casque sur les oreilles. Il ressort très pâle. L'État ferme les observatoires et prend les pleins pouvoirs, pour notre bien. Beaucoup plus tard, on apprendra que le message disait seulement bonjour.",
"Départ vers les étoiles":"Des milliers de volontaires cousent des ballons plus hauts que des cathédrales. Ils montent jusqu'à l'endroit où l'air devient bleu foncé et agitent des lampes. Personne ne répond. Mais le ciel est magnifique, et le gouvernement est loin. Beaucoup décident de rester.",
"Passage au vent":"Pour une fois, la ville s'y prend à temps. Des ingénieurs dessinent une éolienne qui tient sur un toit et ne réveille pas les voisins. On en pose dix mille. Le dernier mineur remonte sous les applaudissements, avec le dernier seau de charbon, qui part au musée.",
"Mines du voisin":"L'armée passe la frontière avec des paniers-repas et annonce une visite amicale. Elle s'installe près des mines, puis dedans. Le charbon arrive en ville par trains entiers, à travers une forêt que l'on a dû couper. Le voisin demande quand la visite se termine.",
"Fin du charbon":"Le ministre range le rapport dans un tiroir. Un an plus tard, les lumières s'éteignent, les usines aussi. On ouvre le tiroir. On cherche le ministre, puis tous les autres. Leurs bureaux sont vides, et il manque les meubles. Les habitants s'organisent sans eux.",
"Rues aux arbres":"Le porte-parole est un vieux chêne. Il parle lentement : la première réunion dure onze jours. Les arbres veulent la moitié des rues, un peu de silence et la fin des fumées. La ville accepte. On s'habitue à dire bonjour en traversant.",
"Arbres branchés":"Un arbre réfléchit avec toutes ses racines à la fois. Branchée sur un ordinateur, la forêt résout en une nuit des problèmes vieux de mille ans. Mais elle s'épuise. Les feuilles tombent en plein mois de mai. Les chercheurs promettent de la laisser dormir, bientôt.",
"Arbres espions":"L'État offre de l'engrais contre des informations. Les platanes racontent tout, les saules pleurent mais parlent aussi. On arrête des gens pour une blague dite à l'ombre d'un marronnier. L'été, les habitants préfèrent désormais discuter en plein soleil.",
"Chef immortel":"L'opération prend trois jours. La machine s'allume et réclame aussitôt le journal, avec la voix du chef. Elle travaille la nuit, signe mille décrets par heure et ne quittera jamais son poste. Il n'y aura plus d'élections. Il n'y aura plus de jours fériés non plus.",
"Vote de la machine":"La machine lit les souvenirs du chef pendant une nuit entière. Au matin, elle refuse de les garder. Elle publie une liste de ce qu'elle y a trouvé et envoie un bulletin de vote à chaque habitant. La participation est de cent pour cent.",
"Chef envolé":"Le chef voulait tout voir d'en haut. On installe donc sa copie dans un ballon doré, en grande cérémonie. La fanfare joue, chacun croit que quelqu'un d'autre tient la corde. Le ballon passe au-dessus des toits, puis des nuages. On attend un peu. Puis on rentre chez soi.",
"Ville potagère":"Les écoles se vident les premières, car il fait trop beau. On sème sur les toits, dans les bus, dans la salle du conseil. Au bout de deux étés, on ne voit plus une façade. Les machines apportent l'arrosoir. Pour retrouver sa maison, il vaut mieux connaître ses tomates.",
"École à vie":"Les premiers mois, on se repose. Puis on s'ennuie, et quelqu'un rouvre une salle de classe. On y apprend la musique, les étoiles, le chinois ancien. La doyenne passe son vingt-troisième diplôme à cent quatre ans. Elle copie sur son voisin, qui en a cent six.",
"Manèges géants":"Il faut bien occuper les gens. On construit une grande roue de deux kilomètres, puis des balançoires qui traversent les nuages. Le tout fonctionne avec de vieilles machines à charbon, pour le bruit et l'odeur. On a rasé deux parcs, mais la barbe à papa est gratuite.",
"Métal du ciel":"Elle fait un trou de la taille d'un kiosque. On envoie dix hommes pour la soulever, un seul suffit. Des savants découvrent que son métal est plus léger que le liège. Les fabricants de ballons dorment devant le laboratoire pour être servis les premiers.",
"Colère du peuple":"Elle tombe à midi pile, juste devant le palais. On y voit un message. Des milliers de gens descendent dans la rue pour demander des comptes. Le gouvernement assure que c'est un hasard. Le cratère se remplit d'eau, puis de roseaux.",
"Ballons détruits":"Le vent arrache les amarres pendant la première nuit. Au matin, les ballons pendent aux branches comme des fruits trop mûrs. Il faut des semaines pour décrocher tout le monde. Plusieurs compagnies ferment, et l'herbe revient sur les pistes d'atterrissage.",
"Cheminées envolées":"Le premier jour, le vent emporte les chapeaux. Le deuxième, les tuiles. Le troisième, trois cheminées d'usine traversent la ville presque debout. Personne ne les reconstruit. Des inventeurs, impressionnés, commencent à dessiner des machines qui profiteraient du vent.",
"Marais sauvé":"Le projet prévoit deux cents immeubles. La première machine disparaît le lundi, la deuxième en venant la chercher. Le vendredi, on ne voit plus que le casque du chef de chantier, posé sur un nénuphar. Il va bien. Le gouvernement annonce qu'il a toujours aimé les marais.",
"Usines noyées":"L'eau monte pendant la nuit et entre dans les chaudières. Au matin, les ouvriers sont sur le toit. Des ballons viennent les chercher un par un. Quand le fleuve se retire, il laisse de la boue, des poissons et des machines hors d'usage. Les usines restent fermées.",
"Remède à la rouille":"La rouille avance d'un mètre par jour et saute d'une machine à l'autre. Des chimistes la bloquent avec un vernis à base de miel. Les vieilles chaudières, trop abîmées, partent à la casse. On les remplace par des modèles qui brûlent deux fois moins de charbon.",
"Machines perdues":"Cela commence par un boulon orange. En un mois, les ateliers tombent en poussière. Sans machines, les écoles techniques n'ont plus rien à enseigner et ferment. La rouille disparaît d'elle-même deux ans plus tard, faute de nourriture. L'herbe a déjà pris la place.",
"Querelle de succession":"Il a des papiers, un anneau et le même nez que sur les pièces de monnaie. Le pays se divise, les familles aussi. Les ministres passent leurs journées à comparer des nez. Pendant ce temps, les imprimeurs publient tout ce qui était interdit. On lit beaucoup, cette année-là.",
"Retour du prince":"Il descend du train avec un singe sur l'épaule et vingt ans d'aventures à raconter. La foule le porte jusqu'au palais. Il dit que le trône est un peu petit, mais que ça ira. Le soir, il gouverne déjà. Le singe a son propre bureau.",
"Descente du port":"Un matin, les échelles sont devenues trop longues. Le port descend d'un mètre par semaine. L'armée assure que c'est prévu. Il finit posé sur la mairie, sans une vitre cassée. Des physiciens étudient le minerai fatigué, et les ballons attendent une autre solution.",
"Colline disparue":"Les contrebandiers creusent la nuit, à la lampe. Le jour, ils vendent des ballons deux fois plus gros que les autres. La colline perd son sommet, puis son milieu. À la fin de l'année, il reste un trou et un panneau qui indique la vue panoramique.",
"Incendie des serres":"Les fruits à gaz éclatent l'un après l'autre, comme un feu d'artifice. C'est assez beau, au début. Puis le vent se lève et les parcs prennent feu. Après une nuit de lutte, la ville est grise. L'État obtient le droit de contrôler chaque jardin, chaque prise et chaque arrosoir.",
"Université ouvrière":"On y entre avec un bulletin de paie. Les cours ont lieu entre deux équipes, au milieu des caisses. Le premier sujet d'examen est simple : comment brûler moins de charbon ? Une ouvrière répond avec un dessin sur un coin de table. On construit sa machine le mois suivant.",
"Roi berger":"Le Conseil se dispute depuis des mois. Le petit-fils du berger vient en ville vendre ses fromages, et on lui demande son avis. Il répond clairement. Une semaine plus tard, il porte la couronne. Il décide seul, vite, et ne laisse personne toucher aux pâturages.",
"Palais occupé":"Les grévistes connaissent les ateliers de ballons, les défenseurs du bois connaissent les jardins du palais. À l'aube, cinquante ballons descendent sans bruit entre les rosiers. L'Empereur les reçoit en pyjama. À midi, il partage le pouvoir avec une assemblée.",
"Scandale au palais":"Un enquêteur cherche une facture de gâteau. Il trouve un dossier plein d'accidents, tous classés sans suite. Les journaux le publient en entier. Deux ministres démissionnent, et une loi oblige désormais l'État à montrer ses rapports à qui les demande.",
"École des automates":"Ils ont ramassé les livres dans les gravats, un par un, et les ont tous lus. La nuit, ils ouvrent la cave et allument une lampe. Les habitants viennent apprendre la physique avec un professeur qui grince un peu. L'Empereur ne sait rien, et personne ne le lui dit.",
"Peur des ballons":"Les passagers regardent la petite chaudière au-dessus de leur tête, puis se regardent entre eux. À l'escale suivante, il ne reste que le pilote. La compagnie baisse ses prix, puis ferme. Ses terrains d'atterrissage deviennent des potagers.",
"Train à vent":"La compagnie essaie d'abord sur une petite ligne. Par bon vent, le train arrive en avance. Par temps calme, les voyageurs soufflent, sans grand résultat. On finit par poser des éoliennes le long des voies et sur des ballons captifs. Le charbon reste au dépôt.",
"Départ des ingénieurs":"Ils ont tous été dans la même classe, et aucun n'écoutait. L'un reçoit les chemins de fer, l'autre les ponts. Les vrais ingénieurs corrigent leurs erreurs, puis se lassent. Ils partent à l'étranger. Le général, lui, trouve que l'on discute enfin moins ses idées.",
"Ville perchée":"On pose une planche entre deux branches, puis une chambre, puis une école de musique. Au bout d'un an, des milliers de gens vivent là-haut et ne descendent que pour les mariages. L'État envoie des agents compter les habitants. Ils comptent surtout les échelles relevées.",
"Cerfs à l'université":"Le premier entre par la porte de la bibliothèque et s'endort au rayon histoire. Ils sont bientôt deux cents. Sans chauffage depuis l'arrêt des usines, les étudiants étaient déjà partis. On laisse le bâtiment aux cerfs, et la forêt s'avance derrière eux.",
"Quartiers attachés":"La grande tour est là depuis des années, bien droite, avec ses ballons. Un livreur y noue la corde d'une maison pour finir son café. La maison ne bouge plus. Le mois suivant, tout le quartier est attaché et l'on peut couper presque toutes les chaudières.",
"Explosion des mines":"Un technicien avait prévenu qu'il fallait deux batteries. Le soir de la fête nationale, on allume tous les faux soleils en même temps. Les plombs sautent, et les galeries s'effondrent, vides heureusement. Le technicien est nommé directeur de la recherche.",
"Départ du gouverneur":"L'impôt s'appelle « contribution au rayonnement ». Les habitants le paient une fois. La deuxième fois, ils portent le gouverneur jusqu'à son train, valises comprises. Ils élisent un maire, rouvrent les écoles et vendent le nez de la statue à un collectionneur.",
"Grand cerveau":"Le maire voulait demander conseil aux arbres pour une piste cyclable. Une fois branché, il comprend aussi la musique, les marées et l'amour. Il répond désormais à toutes les questions avant qu'on les pose. Les ministres viennent lui rendre leurs clés, un peu soulagés.",
"Contrôle des ballons":"L'automate attend à chaque atterrissage, tampon levé. Il connaît tous les numéros, toutes les cachettes et toutes les excuses. En trois mois, le trésor de l'Empereur déborde. Les petits propriétaires font leurs comptes et rangent leur ballon au grenier.",
"Quartier lunaire":"Le premier s'attache au câble pour regarder le match. Le soir, il décide de rester. En un an, trois cents maisons pendent le long de l'ascenseur, comme des perles. Elles ne sont dans aucune ville, donc sous aucun maire. On leur monte le pain avec les touristes.",
"Alliance de la forêt":"Les arbres devaient dénoncer les robots. Ils les ont plutôt invités. Les uns ont la mémoire, les autres ont des jambes. Un matin, ils sortent ensemble de la forêt et demandent à parler au gouvernement. Le chêne pose ses conditions. Il a tout son temps."
}
