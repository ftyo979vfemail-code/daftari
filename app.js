import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
{
const C = {muscle:'#7E2925', valve:'#EEE2D3', pap:'#94352F', art:'#C8413A', vein:'#4767B6', parter:'#5B7FCC', pvein:'#C45A50', cor:'#E5503F', cvein:'#5C7DC8', lung:'#E3A3A3', lung2:'#D98E8E', air:'#E6CDBB', kid:'#A04A3B', ur:'#E6C99C', adr:'#E3B25A', eso:'#D98C7C', sto:'#D97F72', liv:'#8C3A2E', gall:'#5F8D3B', panc:'#E3B27C', spl:'#7B3147', gy:'#E2B6AD', cb:'#C9958D', bs:'#D9B1A6', cc:'#EFE4DA'};
const COL = {wall:C.muscle,tricuspid:C.valve,mitral:C.valve,pulmvalve:C.valve,pap1:C.pap,pap2:C.pap,pap3:C.pap,pap4:C.pap,pap5:C.pap,aorta1:C.art,aorta2:C.art,svc:C.vein,ivc:C.vein,pulmart:C.parter,pulmvein:C.pvein,rca1:C.cor,rca2:C.cor,rca3:C.cor,rca4:C.cor,lca1:C.cor,lca2:C.cor,lca3:C.cor,cv1:C.cvein,cv2:C.cvein,cv3:C.cvein,
 trachea:C.air,bronchus:C.air,rul:C.lung,rml:C.lung2,rll:C.lung,lul:C.lung2,lll:C.lung,
 rk:C.kid,lk:C.kid,rrv:C.vein,lrv:C.vein,rra:C.art,lra:C.art,rur:C.ur,lur:C.ur,rad:C.adr,lad:C.adr,
 eso:C.eso,stomach:C.sto,duod:C.eso,liver:C.liv,gall:C.gall,panc:C.panc,spleen:C.spl,
 cerebellum:C.cb,pons:C.bs,medulla:C.bs,midbrain:C.bs,callosum:C.cc};
const M = {
heart:{t:'القلب',k:'جهاز الدوران',file:'models/heart.glb',cam:[0.35,0.12,1],cut:'z',cutR:[0.7,-0.25],
 intro:'عضلة مجوّفة بحجم قبضة اليد تقريباً، تضخ الدم بدون توقف عبر دورتين: دورة صغرى للرئتين ودورة كبرى لكل الجسم. حرّكي شريط «مقطع داخلي» حتى تشوفين الحجرات والصمامات من الداخل.',
 w:['قلب','القلب','heart','دوران','دوره دمويه','جهاز الدوران'],
 s:[
 {n:'الأبهر',p:'aorta2',at:[0,0.74,0],c:C.art,d:'أكبر شريان في الجسم. يطلع من البطين الأيسر وينقل الدم المؤكسج لكل أنحاء الجسم.',t:'من بدايته يتفرّع الشريانان التاجيان اللي يغذّون عضلة القلب نفسها.',w:['ابهر','اورطي','aorta']},
 {n:'الوريد الأجوف العلوي',p:'svc',at:[-0.29,0.58,0.1],c:C.vein,d:'يرجّع الدم غير المؤكسج من الرأس والرقبة والذراعين إلى الأذين الأيمن.',t:'جدار الأوردة أرق من الشرايين لأن ضغط الدم بيها أوطأ.',w:['وريد اجوف','vena cava']},
 {n:'الوريد الأجوف السفلي',p:'ivc',at:[-0.29,-0.62,0.1],c:C.vein,d:'يرجّع الدم غير المؤكسج من الجزء السفلي للجسم إلى الأذين الأيمن.',t:'هو أكبر وريد بجسم الإنسان.',w:['وريد اجوف سفلي']},
 {n:'الشريان الرئوي',p:'pulmart',at:[0.1,0.2,0.32],c:C.parter,d:'ينقل الدم غير المؤكسج من البطين الأيمن إلى الرئتين حتى ياخذ أكسجين.',t:'يتفرّع لفروع أصغر وأصغر داخل الرئتين، وهي الفروع الزرقاء اللي تشوفينها حول القلب. هو الشريان الوحيد تقريباً اللي ينقل دم غير مؤكسج.',w:['شريان رئوي','pulmonary artery']},
 {n:'الأوردة الرئوية',p:'pulmvein',at:[0.3,-0.12,-0.45],c:C.pvein,d:'تنقل الدم المؤكسج من الرئتين وترجّعه للأذين الأيسر.',t:'من الأوردة القليلة اللي تنقل دم مؤكسج.',w:['وريد رئوي','اورده رئويه']},
 {n:'الأذين الأيمن',p:'wall',at:[-0.48,-0.15,0.2],c:C.vein,d:'حجرة علوية تستقبل الدم غير المؤكسج من الوريدين الأجوفين، وتدفعه للبطين الأيمن.',t:'بجداره توجد «العقدة الجيبية الأذينية»، منظّم ضربات القلب الطبيعي.',w:['اذين ايمن','right atrium']},
 {n:'البطين الأيمن',p:'wall',at:[-0.05,-0.45,0.7],c:C.vein,d:'حجرة سفلية تضخ الدم غير المؤكسج للرئتين عبر الشريان الرئوي.',t:'جداره أرق من البطين الأيسر لأنه يضخ لمسافة أقصر (للرئتين بس).',w:['بطين ايمن','right ventricle']},
 {n:'البطين الأيسر',p:'wall',at:[0.55,-0.5,0.25],c:C.art,d:'أقوى حجرات القلب وجداره الأسمك. يضخ الدم المؤكسج لكل الجسم عبر الأبهر.',t:'قمة القلب (الذروة) هي نهاية البطين الأيسر، ومنها نحس نبضة القلب على يسار الصدر.',w:['بطين ايسر','left ventricle']},
 {n:'الأذين الأيسر',p:'wall',at:[0.25,-0.05,-0.4],c:C.art,d:'حجرة علوية خلفية تستقبل الدم المؤكسج من الأوردة الرئوية، وتدفعه للبطين الأيسر.',t:'هو أكثر حجرة خلفية بالقلب، قريبة من المريء.',w:['اذين ايسر','left atrium']},
 {n:'الصمام ثلاثي الشُرَف',p:'tricuspid',inner:1,c:C.valve,d:'صمام بين الأذين الأيمن والبطين الأيمن، يفتح حتى يعبر الدم ويسد حتى ما يرجع.',t:'سُمّي هيچ لأن بيه ثلاث وريقات (شُرَف). شغّلي المقطع الداخلي حتى تشوفينه.',w:['صمام ثلاثي','tricuspid']},
 {n:'الصمام التاجي',p:'mitral',inner:1,c:C.valve,d:'صمام بين الأذين الأيسر والبطين الأيسر، بيه وريقتين.',t:'يسمّى أيضاً الصمام المترالي لأن شكله يشبه تاج الأسقف.',w:['صمام تاجي','مترالي','mitral']},
 {n:'العضلات الحُليمية',p:'pap1',inner:1,c:C.pap,d:'عضلات صغيرة داخل البطينين، مربوطة بوريقات الصمامات بحبال وترية.',t:'تشدّ الوريقات وقت الانقباض حتى ما تنقلب للأذين.',w:['عضلات حليميه','papillary']},
 {n:'الشريان التاجي',p:'lca2',c:C.cor,d:'شريان على سطح القلب يغذي عضلة القلب نفسها بالدم المؤكسج.',t:'انسداده يمنع وصول الدم لجزء من عضلة القلب، وهذا اللي يسبب الجلطة القلبية.',w:['شريان تاجي','coronary']}
 ]},
lungs:{t:'الرئتان',k:'الجهاز التنفسي',file:'models/lungs.glb',cam:[0.2,0.1,1],cut:'z',cutR:[0.65,-0.5],
 intro:'عضوان إسفنجيان داخل القفص الصدري، بيهم ملايين الأكياس الهوائية الصغيرة اللي يصير بيها تبادل الأكسجين وثاني أكسيد الكاربون ويا الدم.',
 w:['رئه','رئتين','الرئتان','رئة','lungs','lung','تنفس','الجهاز التنفسي'],
 s:[
 {n:'القصبة الهوائية',p:'trachea',at:[0,0.8,0.2],c:C.air,d:'أنبوب تدعمه حلقات غضروفية بشكل حرف C، ينقل الهواء من الحنجرة للرئتين.',t:'الحلقات الغضروفية تخلّيها مفتوحة دائماً وما تنطبق وقت الشهيق.',w:['قصبه هوائيه','trachea']},
 {n:'القصبات الهوائية',p:'bronchus',at:[0.05,0.15,0.1],inner:1,c:C.air,d:'القصبة الهوائية تتفرّع لقصبتين رئيسيتين يمنى ويسرى، وبعدين لفروع أصغر داخل كل فص.',t:'القصبة اليمنى أعرض وأقصر وأكثر عمودية، لهذا الأجسام الغريبة تدخلها أكثر.',w:['قصبات','bronchi']},
 {n:'الفص العلوي الأيمن',p:'rul',c:C.lung,d:'الجزء العلوي من الرئة اليمنى.',t:'الرئة اليمنى بيها ثلاث فصوص: علوي وأوسط وسفلي.',w:['فص علوي ايمن']},
 {n:'الفص الأوسط الأيمن',p:'rml',c:C.lung2,d:'فص موجود بالرئة اليمنى بس، بين الفص العلوي والسفلي.',t:'الرئة اليسرى ما بيها فص أوسط.',w:['فص اوسط']},
 {n:'الفص السفلي الأيمن',p:'rll',c:C.lung,d:'أكبر فصوص الرئة اليمنى، يستند على الحجاب الحاجز.',t:'الحجاب الحاجز ينزل وقت الشهيق فتتوسع الرئتين ويدخل الهواء.',w:['فص سفلي ايمن']},
 {n:'الفص العلوي الأيسر',p:'lul',c:C.lung2,d:'الجزء العلوي من الرئة اليسرى.',t:'بحافته توجد «الثلمة القلبية»، مكان يتجوّف حتى يترك مجال للقلب.',w:['فص علوي ايسر']},
 {n:'الفص السفلي الأيسر',p:'lll',c:C.lung,d:'الجزء السفلي من الرئة اليسرى.',t:'الرئة اليسرى أصغر من اليمنى وبيها فصين بس لأن القلب مايل لجهتها.',w:['فص سفلي ايسر']}
 ]},
kidney:{t:'الكليتان',k:'الجهاز البولي',file:'models/kidney.glb',cam:[0,0.15,1],cut:'z',cutR:[0.3,-0.3],
 intro:'عضوان على شكل حبة الفاصوليا، يقعان على جانبي العمود الفقري خلف البطن. ينقّون الدم من الفضلات والأملاح الزائدة ويكوّنون البول.',
 w:['كليه','كلى','الكليتان','الكلية','kidney','بولي','الجهاز البولي'],
 s:[
 {n:'الكلية اليمنى',p:'rk',c:C.kid,d:'تنقّي الدم وتكوّن البول، وتساعد بتنظيم ضغط الدم وكمية الماء بالجسم.',t:'تكون أوطأ شوية من اليسرى لأن الكبد فوگها.',w:['كليه يمنى']},
 {n:'الكلية اليسرى',p:'lk',c:C.kid,d:'بداخل كل كلية تقريباً مليون وحدة ترشيح صغيرة اسمها النفرونات.',t:'الإنسان يگدر يعيش بكلية وحدة سليمة.',w:['كليه يسرى','نفرون']},
 {n:'الشريان الكلوي',p:'rra',c:C.art,d:'يجيب الدم من الأبهر للكلية حتى يتنقّى.',t:'الكليتين تستلم تقريباً خُمس إلى ربع الدم اللي يضخه القلب كل دقيقة.',w:['شريان كلوي','renal artery']},
 {n:'الوريد الكلوي',p:'lrv',c:C.vein,d:'يرجّع الدم المنقّى من الكلية للوريد الأجوف السفلي.',t:'الوريد الكلوي الأيسر أطول من الأيمن لأنه يعبر قدّام الأبهر.',w:['وريد كلوي','renal vein']},
 {n:'الحالب',p:'lur',at:[0.28,-0.3,0.2],c:C.ur,d:'أنبوب عضلي رفيع ينقل البول من الكلية للمثانة بحركات تموّجية.',t:'لكل كلية حالب واحد.',w:['حالب','ureter']},
 {n:'الغدة الكظرية',p:'lad',c:C.adr,d:'غدة صغيرة فوق كل كلية، تفرز هرمونات مثل الأدرينالين والكورتيزول.',t:'الأدرينالين هو هرمون «الكر والفر» اللي يسرّع القلب وقت الخوف.',w:['غده كظريه','adrenal']}
 ]},
digestive:{t:'الجهاز الهضمي العلوي',k:'الجهاز الهضمي',file:'models/digestive.glb',cam:[0,0.1,1],cut:'z',cutR:[0.4,-0.4],
 intro:'مجموعة أعضاء تهضم الطعام وتحوّله لمواد بسيطة يمتصها الجسم. هنا المريء والمعدة والاثنا عشر، ويّا الكبد والمرارة والبنكرياس اللي يساعدون بالهضم.',
 w:['هضم','هضمي','الجهاز الهضمي','digestive','معده','كبد','بنكرياس','مراره','طحال','مريء'],
 s:[
 {n:'المريء',p:'eso',at:[0,0.8,0],c:C.eso,d:'أنبوب عضلي ينقل الطعام من البلعوم للمعدة بحركات تموّجية.',t:'طوله تقريباً 25 سم عند البالغين.',w:['مريء','مري','esophagus']},
 {n:'المعدة',p:'stomach',c:C.sto,d:'كيس عضلي يخزّن الطعام ويخلطه بعصارة حمضية وإنزيمات تبدي بهضم البروتين.',t:'بطانتها مغطاة بطبقة مخاط تحميها من حامضها القوي.',w:['معده','stomach']},
 {n:'الاثنا عشر',p:'duod',c:C.eso,d:'أول جزء من الأمعاء الدقيقة. بيه تختلط العصارة الصفراوية وعصارة البنكرياس ويّا الطعام.',t:'سمّي هيچ لأن طوله يقارب عرض 12 إصبع.',w:['اثنا عشر','اثني عشر','duodenum']},
 {n:'الكبد',p:'liver',c:C.liv,d:'أكبر غدة داخلية بالجسم. يفرز العصارة الصفراوية، ويخزن الكلايكوجين، وينقّي الدم من السموم.',t:'عنده قدرة كبيرة يجدد نفسه حتى لو انشال جزء منه.',w:['كبد','liver']},
 {n:'المرارة',p:'gall',c:C.gall,d:'كيس صغير تحت الكبد يخزن العصارة الصفراوية ويركّزها.',t:'الصفراء تساعد على هضم الدهون.',w:['مراره','gallbladder']},
 {n:'البنكرياس',p:'panc',c:C.panc,d:'غدة خلف المعدة تفرز إنزيمات هاضمة للأمعاء، وهرموني الإنسولين والگلوكاگون اللي ينظمون سكر الدم.',t:'يشتغل كغدة هضمية وكغدة هرمونية بنفس الوقت.',w:['بنكرياس','pancreas','انسولين']},
 {n:'الطحال',p:'spleen',c:C.spl,d:'عضو بالجهة اليسرى العليا من البطن، ينقّي الدم من كريات الدم الحمراء القديمة ويساعد المناعة.',t:'هو مو جزء من الجهاز الهضمي، بس موقعه جنب المعدة.',w:['طحال','spleen']}
 ]},
brain:{t:'الدماغ',k:'الجهاز العصبي',file:'models/brain.glb',cam:[1,0.25,0.25],cut:'x',cutR:[0.8,0],
 intro:'مركز التحكم بالجسم كله: التفكير والحركة والإحساس والذاكرة. سطحه مليان تلافيف حتى تزيد مساحته. حرّكي المقطع حتى تشوفين النص الداخلي.',
 w:['دماغ','الدماغ','مخ','brain','عصبي','الجهاز العصبي'],
 s:[
 {n:'الفص الجبهي',p:'g72654',c:'#E7A99E',d:'مسؤول عن التفكير والتخطيط واتخاذ القرار والتحكم بالسلوك.',t:'آخر جزء يكمل نضجه بالدماغ، تقريباً بأوائل العشرينات.',w:['فص جبهي','frontal']},
 {n:'التلفيف الحركي',p:'g72662',c:'#D98FA6',d:'يرسل أوامر الحركة الإرادية للعضلات.',t:'كل نصف من الدماغ يحرّك الجهة المعاكسة من الجسم.',w:['تلفيف حركي','motor']},
 {n:'التلفيف الحسي',p:'g72666',c:'#BCA5E8',d:'يستقبل الإحساس باللمس والحرارة والألم من الجسم.',t:'يقع خلف التلفيف الحركي مباشرة.',w:['تلفيف حسي','sensory']},
 {n:'الفص الصدغي',p:'g72686',c:'#9FB6E8',d:'مسؤول عن السمع وفهم اللغة والذاكرة.',t:'بداخله يوجد الحُصين، المهم لتكوين الذكريات الجديدة.',w:['فص صدغي','temporal','ذاكره']},
 {n:'الفص القذالي',p:'g72976',c:'#9ED0B8',d:'مركز الرؤية، يفسّر الإشارات اللي توصل من العينين.',t:'يقع بمؤخرة الرأس.',w:['فص قذالي','occipital','رؤيه']},
 {n:'المخيخ',p:'cerebellum',c:C.cb,d:'ينسّق الحركة والتوازن ويخلّي حركاتنا دقيقة وسلسة.',t:'حجمه صغير، بس بيه أكثر من نص الخلايا العصبية بالدماغ.',w:['مخيخ','cerebellum','توازن']},
 {n:'جذع الدماغ',p:'pons',c:C.bs,d:'يربط الدماغ بالحبل الشوكي، وينظم التنفس ونبض القلب.',t:'يتكوّن من الدماغ المتوسط والجسر والنخاع المستطيل.',w:['جذع الدماغ','قنطره','جسر','brainstem']},
 {n:'الجسم الثفني',p:'callosum',inner:1,c:C.cc,d:'حزمة كبيرة من الألياف العصبية تربط نصفي الدماغ حتى يتواصلون.',t:'تشوفينه من تحركين المقطع الداخلي للنص.',w:['جسم ثفني','corpus callosum']}
 ]}
};

const ORDER=['heart','lungs','brain','kidney','digestive'];
const SUGG=['البركان','الذرة','الخلية الحيوانية','الحمض النووي DNA','المجموعة الشمسية','الدائرة الكهربائية','القلب','الدماغ'];
const norm=s=>(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/(^|\s)ال/g,'$1').replace(/\s+/g,' ').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const stage=$('stage'),info=$('info'),lbls=$('lbls'),lines=$('lines'),load=$('load'),card=$('card'),cardIn=$('cardIn'),cut=$('cut'),bAuto=$('bAuto'),bNames=$('bNames');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

// ---------- 3D ----------
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.95;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.localClippingEnabled=true;
stage.prepend(renderer.domElement);
const scene=new THREE.Scene();
scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),0.04).texture;
const key=new THREE.DirectionalLight(0xfff1ea,1.6);key.position.set(2,3,3);scene.add(key);
const rim=new THREE.DirectionalLight(0xbca5e8,1.1);rim.position.set(-3,1,-2);scene.add(rim);
scene.add(new THREE.AmbientLight(0xffffff,0.18));
const cam=new THREE.PerspectiveCamera(32,1,0.05,50);
const ctl=new OrbitControls(cam,renderer.domElement);ctl.enableDamping=true;ctl.minDistance=1.4;ctl.maxDistance=9;ctl.autoRotate=!reduce;ctl.autoRotateSpeed=0.9;ctl.enablePan=false;
ctl.addEventListener('start',()=>{if(ctl.autoRotate){ctl.autoRotate=false;sync()}});
const clip=new THREE.Plane(new THREE.Vector3(0,0,-1),10);
const loader=new GLTFLoader();
let root=null,T=null,spots=[],sel=-1,showNames=true,tween=null,busy=false,job=0;
function sync(){bAuto.setAttribute('aria-pressed',String(ctl.autoRotate));bNames.setAttribute('aria-pressed',String(showNames))}
sync();
function mat(hex,o=1,rough=0.45){
  const m=new THREE.MeshPhysicalMaterial({color:new THREE.Color(hex),roughness:rough,metalness:0,clearcoat:0.45,clearcoatRoughness:0.35,sheen:0.15,sheenColor:new THREE.Color('#ffb3b3'),side:THREE.DoubleSide,clippingPlanes:[clip],transparent:o<1,opacity:o,depthWrite:o>=0.6});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(!gl_FrontFacing){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.62,0.22,0.2),0.45);}');};
  return m;
}
function clear(){spots=[];sel=-1;lbls.innerHTML='';lines.innerHTML='';if(root){scene.remove(root);root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});root=null}}
function frame(dir,dist){const d=new THREE.Vector3(...dir).normalize();cam.position.copy(d.multiplyScalar(dist));ctl.target.set(0,0,0);cam.lookAt(0,0,0);ctl.update()}
function setCut(){
  const c=T&&T.cut;if(!c){clip.constant=10;return}
  const v=+cut.value/100;clip.normal.set(c.ax==='x'?-1:0,0,c.ax==='z'?-1:0);
  clip.constant=v<=0.001?10:c.r[0]+(c.r[1]-c.r[0])*v;
}
cut.addEventListener('input',setCut);

const num=(v,d,a=-3,b=3)=>{v=+v;return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const vec=(a,d=[0,0,0])=>Array.isArray(a)?[0,1,2].map(i=>num(a[i],d[i])):d;
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#BCA5E8';
class Helix extends THREE.Curve{constructor(r,h,t){super();this.r=r;this.h=h;this.t=t}getPoint(u,o=new THREE.Vector3()){const a=u*Math.PI*2*this.t;return o.set(this.r*Math.cos(a),this.h*(u-0.5),this.r*Math.sin(a))}}
function shape(p){
  const s=Array.isArray(p.s)?p.s.map(x=>num(x,0.2,0.005,2.5)):[0.2,0.2,0.2];let g,anchor=null;
  switch(p.shape){
    case 'box':g=new RoundedBoxGeometry(s[0]||.3,s[1]||s[0]||.3,s[2]||s[0]||.3,3,Math.min(s[0]||.3,s[1]||.3,s[2]||.3)*0.12);break;
    case 'cylinder':g=new THREE.CylinderGeometry(s[0]||.2,s[2]??s[0]??.2,s[1]||.5,48);break;
    case 'cone':g=new THREE.ConeGeometry(s[0]||.3,s[1]||.6,48);break;
    case 'torus':g=new THREE.TorusGeometry(s[0]||.5,Math.min(s[1]||.03,(s[0]||.5)*0.9),20,96);break;
    case 'capsule':g=new THREE.CapsuleGeometry(s[0]||.15,s[1]||.4,8,24);break;
    case 'disc':g=new THREE.CylinderGeometry(s[0]||.4,s[0]||.4,s[1]||.04,64);break;
    case 'tube':{const pts=(Array.isArray(p.pts)?p.pts:[]).slice(0,16).map(q=>new THREE.Vector3(...vec(q)));if(pts.length<2)return null;const cv=new THREE.CatmullRomCurve3(pts);g=new THREE.TubeGeometry(cv,Math.max(24,pts.length*16),s[0]||.03,12,false);anchor=cv.getPoint(0.5);break}
    case 'helix':{const cv=new Helix(s[0]||.3,s[1]||1.4,Math.min(12,s[2]||4));g=new THREE.TubeGeometry(cv,320,s[3]||.03,10,false);break}
    default:g=new THREE.SphereGeometry(1,48,32);
  }
  const m=new THREE.Mesh(g,mat(hex(p.c),num(p.o,1,0.12,1)));
  if(!p.shape||p.shape==='sphere')m.scale.set(s[0]||.2,s[1]||s[0]||.2,s[2]||s[0]||.2);
  if(p.shape!=='tube'){m.position.set(...vec(p.p));const r=vec(p.r).map(x=>x*Math.PI/180);m.rotation.set(r[0],r[1],r[2])}
  m.updateMatrixWorld(true);
  return {m,anchor:anchor||m.getWorldPosition(new THREE.Vector3())};
}
function anchorOn(mesh,s){
  const g=mesh.geometry,a=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3();
  let target;
  if(s.at)target=new THREE.Vector3(...s.at);
  else{g.computeBoundingBox();const c=g.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);target=s.inner?c:c.clone().add(new THREE.Vector3(...T.cam).normalize().multiplyScalar(2))}
  let best=1e9,bi=0;
  for(let i=0;i<a.count;i+=2){v.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld);const d=v.distanceToSquared(target);if(d<best){best=d;bi=i}}
  return {p:new THREE.Vector3().fromBufferAttribute(a,bi).applyMatrix4(mesh.matrixWorld),n:new THREE.Vector3().fromBufferAttribute(n,bi).transformDirection(mesh.matrixWorld)};
}
function show3D(){
  clear();const my=++job;
  $('cutW').style.display=T.cut?'flex':'none';cut.value=0;setCut();
  ctl.autoRotate=!reduce;sync();
  if(T.src==='builtin'){
    const m=M[T.key];load.textContent='يحمّل المجسم…';load.style.display='grid';
    loader.load(m.file,g=>{
      if(my!==job)return;root=g.scene;
      root.traverse(o=>{if(o.isMesh){const nm=o.name.replace(/_\d+$/,'');o.material=mat(COL[nm]||(/^g\d/.test(nm)?C.gy:'#c99'),1,nm==='wall'||nm==='liver'?0.5:0.42);o.userData.part=nm;o.geometry.computeVertexNormals()}});
      scene.add(root);root.updateMatrixWorld(true);
      spots=m.s.map(s=>{let mesh=null;root.traverse(o=>{if(o.isMesh&&o.userData.part===s.p&&!mesh)mesh=o});return mesh?{...s,pos:anchorOn(mesh,s)}:null}).filter(Boolean);
      build();frame(T.cam,5.6);load.style.display='none';
      if(T.focus)pick(spots.findIndex(s=>s.n===T.focus));
    },e=>{load.textContent='يحمّل المجسم… '+(e.total?Math.round(e.loaded/e.total*100)+'%':(e.loaded/1048576).toFixed(1)+' MB')},()=>{load.textContent='ما گدرت أحمّل المجسم. جرّبي تحدّثين الصفحة.'});
  }else{
    root=new THREE.Group();
    for(const p of T.scene.parts.slice(0,26)){
      const r=shape(p);if(!r)continue;root.add(r.m);
      if(p.name&&spots.length<12){const dir=r.anchor.clone();spots.push({n:String(p.name).slice(0,40),d:p.desc||'',t:p.tip||'',c:hex(p.c),pos:{p:r.anchor,n:dir.lengthSq()>1e-4?dir.normalize():new THREE.Vector3(0,0,1)},free:1})}
    }
    scene.add(root);build();frame(T.cam,4.4);load.style.display='none';
  }
}
function build(){
  lbls.innerHTML=spots.map((s,i)=>`<button class="lbl" data-i="${i}" aria-pressed="false" style="border-color:${s.c}">${esc(s.n)}</button><span class="dot"></span>`).join('');
  lines.innerHTML=spots.map(s=>`<line stroke="${s.c}" stroke-width="1.4" stroke-opacity=".75"/>`).join('');
  lbls.querySelectorAll('.lbl').forEach(b=>b.onclick=()=>pick(+b.dataset.i));
}
function pick(i){
  if(i<0||!spots[i])return;sel=i;
  lbls.querySelectorAll('.lbl').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===i)));
  const s=spots[i];
  if(s.inner&&T.cut&&+cut.value<55){cut.value=55;setCut()}
  ctl.autoRotate=false;sync();
  const dist=cam.position.length(),p=s.pos.p,dir=(s.inner||p.lengthSq()<0.01)?cam.position.clone().normalize():new THREE.Vector3(p.x,p.y*0.4,p.z).normalize().lerp(cam.position.clone().normalize(),0.35).normalize();
  tween={from:cam.position.clone(),to:dir.multiplyScalar(Math.max(3.4,Math.min(dist,5.6))),t:0};
  partPanel(s);
}

// ---------- topics ----------
function builtinTopic(k,focus){const m=M[k];return{src:'builtin',key:k,title:m.t,field:m.k,intro:m.intro,detail:m.detail||[],steps:m.steps||[],facts:m.facts||[],parts:m.s.map(s=>s.n),cam:m.cam,cut:m.cut?{ax:m.cut,r:m.cutR}:null,focus}}
function aiTopic(o,q){
  const sc=o.scene&&Array.isArray(o.scene.parts)?o.scene:{parts:[]};
  return{src:'ai',q,title:o.title||q,field:o.field||'',intro:o.intro||'',detail:(o.detail||[]).slice(0,6),steps:(o.steps||[]).slice(0,8),facts:(o.facts||[]).slice(0,6),parts:sc.parts.filter(p=>p&&p.name).map(p=>p.name).slice(0,12),scene:sc,cam:vec(sc.cam,[0.45,0.3,1]),cut:sc.cut===false?null:{ax:'z',r:[1.15,-0.95]},note:o.note||''}
}

// ---------- panels ----------
function chips(){const I=d=>`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  $('chips').innerHTML=`<div class="seg"><button data-k="sources" aria-pressed="${view==='src'}">${I('M4 5.5A1.5 1.5 0 0 1 5.5 4H10l2 2h6.5A1.5 1.5 0 0 1 20 7.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z')}مصادري</button><button data-k="notebook" aria-pressed="${view==='nb'}">${I('M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6zM6 3v18M10 8h6M10 12h6')}الدفتر الذكي</button><button data-k="stickers" aria-pressed="${view==='st'}">${I('M12 3l2.4 5.6L20 9.3l-4.3 3.9 1.2 5.8L12 16l-4.9 3 1.2-5.8L4 9.3l5.6-.7z')}مولّد الملصقات</button><button data-k="lab" aria-pressed="${view==='lab'&&!(T&&T.src==='builtin')}">${I('M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5')}المختبر 3D</button></div><span class="nlab">مجسمات تشريحية</span><div class="orgs">`+ORDER.map(k=>`<button data-k="${k}" aria-pressed="${!!T&&T.src==='builtin'&&T.key===k&&view==='lab'}">${esc(M[k].t)}</button>`).join('')+'</div>'}
$('chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k==='lab'){leaveSticker();view='lab';homePanel();chips();$('q').focus();return}if(b.dataset.k==='sources')srcMode();else if(b.dataset.k==='notebook')nbMode();else if(b.dataset.k==='stickers')stickerMode();else openLab(builtinTopic(b.dataset.k))});
let view='home';
function credit(){return T&&T.src==='builtin'?`<div class="credit">المجسم: <a href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noopener">BodyParts3D</a> © The Database Center for Life Science، بترخيص CC BY-SA 2.1 Japan. بسّطته MAYA وحوّلته لصيغة GLB. الشرح تعليمي مبسّط ومو بديل عن كتابك المنهجي.</div>`:`<div class="credit">المجسم والشرح بناهم ذكاء MAYA الاصطناعي تلقائياً. المجسم تقريبي للتوضيح، والمعلومات تحتاج مراجعة مع كتابك المنهجي.</div>`}
function home(){
  card.classList.remove('on');$('tools').style.display='';
  if(!T||T.src!=='builtin'||view!=='lab'){T=builtinTopic('heart');view='lab';show3D()}
  chips();homePanel();
}
function homePanel(){
  leaveSticker();
  const rec=(store.get('maya3d:recent')||[]).slice(0,8);
  info.innerHTML=`<div class="k">مختبر MAYA</div><h1>شنو تحبين تفهمين اليوم؟</h1>
  <p>اكتبي أي موضوع علمي بالأعلى، أو صوّري رسمة من كتابك. مايا تحلّله هنا، وتضغطين «عرض تفصيلي» حتى يتبدّل المجسم بنفس المكان.</p>
  <div class="parts">${SUGG.map(x=>`<button data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div>
  <div class="tip"><b>هسه تشوفين:</b> ${esc(T?T.title:'القلب')}. اضغطي على أي كلمة حول المجسم حتى يطلع شرحها.</div>
  ${rec.length?`<h3>آخر بحوثك</h3><div class="parts">${rec.map(r=>`<button data-q="${esc(r)}">${esc(r)}</button>`).join('')}</div>`:''}
  <div class="tip"><b>مجسمات حقيقية:</b> القلب والرئتان والدماغ والكليتان والجهاز الهضمي مبنية من مسح لجسم إنسان حقيقي. باقي المواضيع تبنيها مايا تلقائياً.</div>${credit()}`;
  info.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>search(b.dataset.q));info.scrollTop=0;
}
function analysisView(t){
  leaveSticker();
  card.classList.remove('on');badge('');
  const parts=t.parts.slice(0,10);
  info.innerHTML=`<div class="k">نتيجة التحليل · ${esc(t.field)}</div><h1>${esc(t.title)}</h1><p>${esc(t.intro)}</p>
  <div class="steps"><div class="done"><i>✓</i>فهم الموضوع</div><div class="done"><i>✓</i>تحديد ${parts.length||'ال'} أجزاء</div><div class="done"><i>✓</i>${t.src==='builtin'?'اختيار مجسم حقيقي':'تصميم المجسم'}</div></div>
  <button class="btn big" id="det">عرض تفصيلي</button>
  ${parts.length?`<h3>الأجزاء</h3><div class="parts">${parts.map(n=>`<button data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:''}
  ${t.facts.length?`<h3>أهم المعلومات</h3><ul>${t.facts.slice(0,3).map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}
  <button class="btn ghost" id="nw">بحث جديد</button>`;
  $('det').onclick=()=>openLab(t);$('nw').onclick=()=>{homePanel();$('q').focus()};
  info.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>openLab({...t,focus:b.dataset.n}));info.scrollTop=0;
}
function openLab(t){
  leaveSticker();
  T=t;view='lab';card.classList.remove('on');badge('');$('tools').style.display='';chips();
  try{history.replaceState(null,'',t.src==='builtin'?'#'+t.key:location.pathname+location.search)}catch(e){}
  show3D();topicPanel();
}
function topicPanel(){
  const t=T;sel=-1;lbls.querySelectorAll('.lbl').forEach(b=>b.setAttribute('aria-pressed','false'));
  info.innerHTML=`<div class="k">${esc(t.field)}</div><h1>${esc(t.title)}</h1><p>${esc(t.intro)}</p>
  <div class="tip"><b>جرّبي:</b> اضغطي على أي كلمة حول المجسم حتى يطلع شرحها${t.cut?'، وحرّكي «مقطع داخلي» حتى تشوفين من جوّا':''}.</div>
  ${t.detail.length?`<h3>الشرح المفصّل</h3>${t.detail.map(p=>`<p>${esc(p)}</p>`).join('')}`:''}
  ${t.steps.length?`<h3>كيف يشتغل</h3><ol>${t.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:''}
  ${t.facts.length?`<h3>معلومات مهمة للامتحان</h3><ul>${t.facts.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}
  ${t.src==='builtin'&&!t.detail.length?`<button class="btn" id="deep">شرح أعمق من مايا</button><span id="deepm" style="font-size:13px;color:var(--mute)"></span>`:''}
  <h3>الأجزاء</h3><div class="parts">${t.parts.map(n=>`<button data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
  <div class="row"><button class="btn ghost" id="cpAll">نسخ الشرح للدفتر</button><button class="btn ghost" id="nw2">بحث جديد</button></div><span id="cpm" style="font-size:13px;color:var(--ok);min-height:20px"></span>
  ${t.note?`<div class="warn">${esc(t.note)}</div>`:''}${credit()}`;
  info.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>pick(spots.findIndex(s=>s.n===b.dataset.n)));
  $('nw2').onclick=()=>{homePanel();$('q').focus()};
  $('cpAll').onclick=()=>copy([t.title,t.intro,...t.detail,...t.steps.map((s,i)=>(i+1)+'. '+s),...t.facts.map(f=>'• '+f)].join('\n'));
  if($('deep'))$('deep').onclick=deeper;
  info.scrollTop=0;
}
function partPanel(s){
  const t=T;
  info.innerHTML=`<div class="k">${esc(t.title)} · ${esc(t.field)}</div><h2><b style="background:${s.c}"></b>${esc(s.n)}</h2><p>${esc(s.d)}</p>${s.t?`<div class="tip"><b>معلومة:</b> ${esc(s.t)}</div>`:''}
  <div class="row"><button class="btn" id="cp">نسخ الشرح للدفتر</button><button class="btn ghost" id="bk">الشرح الكامل</button></div><span id="cpm" style="font-size:13px;color:var(--ok);min-height:20px"></span>
  <div class="parts">${spots.map(x=>`<button data-n="${esc(x.n)}" aria-pressed="${x.n===s.n}">${esc(x.n)}</button>`).join('')}</div>${credit()}`;
  info.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>pick(spots.findIndex(x=>x.n===b.dataset.n)));
  $('bk').onclick=topicPanel;$('cp').onclick=()=>copy(`${s.n}: ${s.d}${s.t?'\nمعلومة: '+s.t:''}`);
  info.scrollTop=0;
}
async function copy(text){try{await navigator.clipboard.writeText(text);$('cpm').textContent='انتسخ. الصقيه بدفترك.'}catch(e){$('cpm').textContent='ما گدرت أنسخ تلقائياً؛ حدّدي النص وانسخيه.'}}

// ---------- AI ----------
let sampleP=null;
function getSample(){if(!sampleP)sampleP=(window.claude&&window.claude.use)?window.claude.use('sample').catch(()=>null):Promise.resolve(null);return sampleP}
const RULES=`Return ONLY one JSON object, no markdown, no prose. All text values in clear simple Modern Standard Arabic suitable for school/university students in Iraq. Be scientifically accurate; if unsure about a detail, leave it out.
Schema:
{"ok":true|false,"reason":"Arabic, only when ok is false",
"title":"Arabic title","field":"subject in Arabic (أحياء، فيزياء، كيمياء، جيولوجيا، فلك، هندسة، جغرافيا...)",
"builtin":"heart|lungs|brain|kidney|digestive|none — use one of the first five ONLY if the topic is that organ/system or one of its parts",
"focus":"if builtin is not none and the topic is a specific part, its Arabic name, else empty",
"intro":"2 sentences","detail":["3-5 short paragraphs explaining in depth"],"steps":["0-7 ordered steps of how it works or forms"],"facts":["3-5 key exam facts"],
"note":"optional short Arabic caution if the 3D model is a big simplification",
"scene":{"cam":[x,y,z],"cut":true|false,"parts":[...]}}
scene is REQUIRED when builtin is none. Build a clear, recognisable educational 3D model of the topic from primitives, centred at the origin, everything inside the cube -1..1. Y is up, +Z faces the viewer. Use 8-24 parts. Part:
{"name":"Arabic label, or empty string for decorative pieces","shape":"sphere|box|cylinder|cone|torus|capsule|tube|helix|disc","p":[x,y,z],"s":[...],"r":[rx,ry,rz in degrees],"c":"#RRGGBB","o":opacity 0.15-1,"pts":[[x,y,z],...] (tube only),"desc":"1-2 sentences","tip":"one extra fact"}
Sizes: sphere s=[rx,ry,rz]; box s=[w,h,d]; cylinder s=[radiusTop,height,radiusBottom]; cone s=[radius,height]; torus s=[radius,tubeRadius] (lies in the XY plane, rotate [90,0,0] to lay it flat); capsule s=[radius,length]; tube s=[tubeRadius] with 3-12 pts; helix s=[radius,height,turns,tubeRadius] (vertical); disc s=[radius,thickness] (flat, horizontal).
Label 5-10 meaningful parts (non-empty name, each name unique) and give each labelled part desc and tip. Use distinct realistic colours; make outer shells semi-transparent (o 0.25-0.4) when inner parts matter, and set cut true when there is an inside worth slicing. Keep the real structure and proportions where possible.
Set ok false for unsafe requests (weapons, explosives, drugs, self-harm) or anything that is not an educational topic.`;
async function askAI(prompt,img){
  const s=await getSample();
  if(!s)throw{code:'none'};
  const res=await s(prompt,{modelTier:'default',images:img?[img]:undefined,onText:({text})=>{const n=$('aiN');if(n)n.textContent=Math.min(99,Math.round(text.length/45))+'%'}});
  const tx=res.text||'',a=tx.indexOf('{'),b=tx.lastIndexOf('}');
  if(a<0||b<a)throw{code:'parse'};
  return JSON.parse(tx.slice(a,b+1));
}
function thinking(label){
  leaveSticker();
  badge(`مايا تحلّل «${esc(label)}»… <b id="aiN">0%</b>`);
  info.innerHTML=`<div class="k">جاري التحليل</div><h1>${esc(label)}</h1><div class="steps"><div class="done"><i>✓</i>استلام الموضوع</div><div class="now"><i></i>فهم الموضوع وتحديد أجزائه</div><div><i></i>تصميم المجسم ثلاثي الأبعاد</div><div><i></i>كتابة الشرح</div></div><p style="color:var(--mute);font-size:14px">تگدرين تستمرين تدوّرين المجسم الحالي لحد ما يخلص التحليل.</p>`;
}
function badge(h){const b=$('badge');b.innerHTML=h;b.style.display=h?'flex':'none'}
function fail(e,label){
  badge('');
  const msg=e&&e.code==='none'?'التحليل الذكي يشتغل بعد تسجيل الدخول. المجسمات الحقيقية تشتغل بأي مكان.':e&&e.code==='not_granted'?'ما انطت موافقة لمايا حتى تحلّل. اضغطي حلّلي مرة ثانية ووافقي.':e&&e.code==='rate_limited'?'وصلتي للحد المسموح هسه. جرّبي بعد شوية.':e&&e.code==='parse'?'مايا رجّعت جواب ناقص. جرّبي مرة ثانية أو اكتبي الموضوع بطريقة ثانية.':'صار خطأ بالتحليل. جرّبي مرة ثانية.';
  info.innerHTML=`<div class="k">ما كمل التحليل</div><h1>${esc(label)}</h1><p>${esc(msg)}</p><h3>جرّبي المجسمات الحقيقية</h3><div class="parts">${ORDER.map(k=>`<button data-k="${k}">${esc(M[k].t)}</button>`).join('')}</div><button class="btn ghost" id="nw">رجوع</button>`;
  info.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>analysisView(builtinTopic(b.dataset.k)));$('nw').onclick=homePanel;
}
function remember(q){const r=(store.get('maya3d:recent')||[]).filter(x=>x!==q);r.unshift(q);store.set('maya3d:recent',r.slice(0,10))}
function fromAI(o,q){
  if(o.ok===false){badge('');info.innerHTML=`<div class="k">ما گدرت أحلّل هذا الطلب</div><h1>${esc(q)}</h1><p>${esc(o.reason||'هذا الموضوع ما يناسب المختبر التعليمي.')}</p><button class="btn ghost" id="nw">بحث جديد</button>`;$('nw').onclick=homePanel;return}
  if(M[o.builtin]){const t=builtinTopic(o.builtin,M[o.builtin].s.some(s=>s.n===o.focus)?o.focus:undefined);t.detail=(o.detail||[]).slice(0,6);t.steps=(o.steps||[]).slice(0,8);t.facts=(o.facts||[]).slice(0,6);if(o.intro)t.intro=o.intro;return analysisView(t)}
  const t=aiTopic(o,q);if(!t.scene.parts.length)return fail({code:'parse'},q);analysisView(t);
}
async function search(text){
  const q=(text||'').trim();if(!q||busy)return;
  $('q').value='';$('sug').classList.remove('on');remember(q);
  const nq=norm(q),hit=IDX.find(e=>e.keys.some(k=>k===nq));
  if(hit){return analysisView(builtinTopic(hit.k,hit.n))}
  const ck='maya3d:t:'+nq,cached=store.get(ck);
  if(cached)return fromAI(cached,q);
  busy=true;thinking(q);
  try{const o=await askAI(`Topic requested by the student: «${q}».\n`+RULES);if(o&&o.ok!==false)store.set(ck,o);fromAI(o,q)}catch(e){fail(e,q)}finally{busy=false}
}
$('img').addEventListener('change',async e=>{
  const f=e.target.files&&e.target.files[0];e.target.value='';if(!f||busy)return;
  busy=true;thinking('تحليل الصورة');
  try{const s=await getSample();const lim=s&&s.limits?await s.limits():null;if(s&&lim&&!lim.images)throw{code:'img'};
    const o=await askAI(`The student uploaded a photo from a textbook or notes. Identify the main scientific topic or diagram shown and build the lab entry for it. If the picture has labels, use them as part names.\n`+RULES,f);fromAI(o,o.title||'الصورة')}
  catch(err){fail(err.code==='img'?{code:'x'}:err,'تحليل الصورة')}finally{busy=false}
});
async function deeper(){
  const b=$('deep');if(!b||busy)return;b.disabled=true;$('deepm').textContent='مايا تكتب…';busy=true;
  const ck='maya3d:d:'+T.key;let o=store.get(ck);
  try{if(!o){o=await askAI(`Explain the topic «${T.title}» (${T.field}) for a student. Return ONLY JSON: {"detail":["3-5 short paragraphs"],"steps":["0-7 ordered steps of how it works"],"facts":["3-5 key exam facts"]} in simple Modern Standard Arabic, scientifically accurate.`);store.set(ck,o)}
    T.detail=(o.detail||[]).slice(0,6);T.steps=(o.steps||[]).slice(0,8);T.facts=(o.facts||[]).slice(0,6);topicPanel()}
  catch(e){b.disabled=false;$('deepm').textContent=e&&e.code==='none'?'سجّلي دخول أول.':'ما كمل، جرّبي مرة ثانية.'}finally{busy=false}
}

// ---------- sources (NotebookLM-style) ----------
let SRC=store.get('maya3d:src')||{sources:[],chat:[],outs:[]};SRC.sources=SRC.sources||[];SRC.chat=SRC.chat||[];SRC.outs=SRC.outs||[];
let srcBusy=false,tts=null,ttsP=null,curOut=null;
const srcSave=()=>{try{const g=document.querySelector('#studio [data-go]');if(g)g.lastChild.textContent='مصادري ('+SRC.sources.length+')'}catch(e){}try{localStorage.setItem('maya3d:src',JSON.stringify(SRC))}catch(e){const n=$('srcWarn');if(n)n.textContent='الذاكرة امتلأت؛ احذفي مصدر أو نتيجة قديمة حتى ينحفظ الجديد.'}};
const getTTS=()=>{if(!ttsP)ttsP=(window.claude&&window.claude.use)?window.claude.use('tts').catch(()=>null):Promise.resolve(null);return ttsP};
const STUDIO=[['audio','ملخص صوتي حواري','M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3'],['guide','دليل دراسة','M5 4h11l3 3v13H5zM9 9h6M9 13h6M9 17h4'],['faq','أسئلة شائعة','M12 18h.01M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7'],['brief','ملخص مركّز','M4 6h16M4 10h16M4 14h10M4 18h7'],['timeline','خط زمني','M4 12h16M7 8v8M12 6v12M17 9v6'],['mind','خريطة ذهنية','M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M5 5l4.5 4.5M19 5l-4.5 4.5M5 19l4.5-4.5M19 19l-4.5-4.5'],['cards','بطاقات حفظ','M4 7h12v12H4zM8 3h12v12'],['quiz','اختبار','M9 11l3 3 8-8M20 12v7H4V5h11'],['table','جدول مقارنة','M4 5h16v14H4zM4 10h16M10 5v14'],['model','مجسم 3D','M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5']];
function srcMode(){
  leaveStickerOnly();leaveNb();view='src';$('srcw').style.display='flex';$('tools').style.display='none';lbls.style.display='none';lines.style.display='none';badge('');ctl.autoRotate=false;sync();
  try{history.replaceState(null,'','#sources')}catch(e){}
  chips();srcPanel();studioBar();chatRender();
}
function leaveSrc(){if($('srcw').style.display!=='flex')return;$('srcw').style.display='none';$('sheet').classList.remove('on');$('tools').style.display='';lbls.style.display=lines.style.display=showNames?'':'none';if(view==='src')view='lab';if(tts)try{tts.stop()}catch(e){}chips()}
function srcPanel(msg){
  const tot=SRC.sources.reduce((a,x)=>a+x.pages.reduce((b,p)=>b+p.text.length,0),0);
  info.innerHTML=`<div class="k">MAYA Sources</div><h1>مصادري</h1><p>ارفعي محاضراتك وكتبك وملاحظاتك، ومايا تجاوب منها بس، وتأشّر على الصفحة اللي أخذت منها.</p>
  <div class="addg">
    <label class="addt pri">${ic('M12 16V4M7 9l5-5 5 5M5 20h14')}<b>رفع ملف</b><span>فيديو، PDF، صور، Word…</span><input id="srcFile" type="file" multiple hidden></label>
    <button class="addt" id="srcYtB" type="button">${ic('M3 7.5A3.5 3.5 0 0 1 6.5 4h11A3.5 3.5 0 0 1 21 7.5v9a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 16.5zM10 9l5 3-5 3z')}<b>رابط</b><span>يوتيوب أو أي موقع</span></button>
    <button class="addt" id="srcPasteB" type="button">${ic('M8 4h8v4H8zM6 6H5v14h14V6h-1M9 13h6M9 17h4')}<b>لصق نص</b><span>محاضرة أو ملاحظات</span></button>
    <button class="addt" id="srcDiscB" type="button">${ic('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4')}<b>من الويب</b><span>مايا تدوّر مصادر</span></button>
  </div>
  <div id="srcPaste" style="display:none;flex-direction:column;gap:8px"><input id="srcPN" placeholder="اسم المصدر، مثلاً: محاضرة الوراثة" style="height:44px;border-radius:12px;border:1.5px solid var(--line);background:var(--panel);padding:0 12px;font-size:15px"><textarea id="srcPT" rows="5" placeholder="الصقي نص المحاضرة أو الملاحظات هنا" style="resize:vertical;border-radius:12px;border:1.5px solid var(--line);background:var(--panel);padding:10px 12px;font-size:15px;line-height:1.7"></textarea><button class="btn" id="srcPAdd">إضافة المصدر</button></div>
  <form id="srcDisc" style="display:none;flex-direction:column;gap:8px"><input id="discQ" placeholder="مثلاً: احياء السادس اعدادي، الفصل الأول الخلية" style="height:44px;border-radius:12px;border:1.5px solid var(--line);background:var(--panel);padding:0 12px;font-size:15px"><button class="btn" type="submit">دوّري</button></form>
  <div id="srcYt" style="display:none;flex-direction:column;gap:8px">
    <input id="ytU" type="url" inputmode="url" placeholder="الصقي أي رابط: فيديو، قائمة تشغيل، قناة، مقال، موقع…" style="height:44px;border-radius:12px;border:1.5px solid var(--line);background:var(--panel);padding:0 12px;font-size:15px;direction:ltr;text-align:left">
    <input id="ytN" placeholder="اسم الفيديو (اختياري)" style="height:44px;border-radius:12px;border:1.5px solid var(--line);background:var(--panel);padding:0 12px;font-size:15px">
    <details style="font-size:13px;color:var(--mute);line-height:1.8"><summary style="cursor:pointer;color:var(--lav)">عندي نص الفيديو (اختياري)</summary>افتحي الفيديو على يوتيوب ← تحت الفيديو اضغطي «…المزيد» ← «إظهار النص» (Show transcript) ← حدّدي كل النص وانسخيه والصقيه هنا. مايا تحفظ الأوقات، وتأشّرلك على الدقيقة اللي أخذت منها الجواب.<div style="margin-top:6px"><textarea id="ytT" rows="5" placeholder="اختياري: الصقي نص الفيديو (Transcript) حتى يكون الملخص أدق وبالأوقات. إذا تركتيه فاضي، مايا تجيب معلومات الفيديو بنفسها." style="resize:vertical;border-radius:12px;border:1.5px solid var(--line);background:var(--panel);padding:10px 12px;font-size:14px;line-height:1.7"></textarea></div></details>

    <button class="btn" id="ytAdd">أضيفي الفيديو</button>
  </div>
  <div id="srcMsg" role="status" style="display:block;font-size:13px;line-height:1.75;color:var(--ok);min-height:18px;flex:none;padding:2px 0">${esc(msg||'')}</div>
  <h3>المصادر (${SRC.sources.length})</h3>
  ${SRC.sources.length?SRC.sources.map(x=>`<div class="srcrow"><input type="checkbox" data-on="${x.id}" ${x.on?'checked':''} aria-label="استخدام ${esc(x.name)}"><span class="nm" title="${esc(x.name)}">${esc(x.name)}</span><span class="mt2">${x.kind==='pdf'?x.pages.length+' صفحة':x.kind==='img'?'صورة':x.kind==='yt'?'فيديو · '+mmss(x.pages[x.pages.length-1].p):x.kind==='ytweb'?'فيديو · من الويب':x.kind==='web'?'من الويب':'نص'}</span>${x.vid?`<button data-play="${x.id}" aria-label="فتح الفيديو بالمربع" title="افتحي الفيديو بالمربع">${ic('M8 5v14l11-7z')}</button>`:''}<button data-del="${x.id}" aria-label="حذف ${esc(x.name)}">${ic('M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13')}</button></div>`).join(''):'<p style="color:var(--mute);font-size:14px">ما بيها مصادر بعد. ارفعي ملف أو الصقي نص حتى تبدين.</p>'}
  <div style="font-size:12px;color:var(--mute)">${(tot/1000).toFixed(0)} ألف حرف · المصادر تنحفظ على هذا الجهاز</div><span id="srcWarn" style="font-size:12px;color:#EAD7B5"></span>
  ${SRC.outs.length?`<h3>نتائج الاستوديو</h3><div class="parts">${SRC.outs.slice(0,14).map((o,i)=>`<button data-out="${i}">${esc(o.title||o.kind)}</button>`).join('')}</div>`:''}
  <div class="warn">للفيديو: أفضل شي ترفعين ملف الفيديو أو تسجيل الشاشة، ومايا تطلّع كل كلمة بثانيتها.</div>`;
  $('srcFile').onchange=e=>{addFiles([...e.target.files]);e.target.value=''};
  $('srcDiscB').onclick=()=>{const d=$('srcDisc'),open=d.style.display!=='flex';['srcDisc','srcYt','srcPaste'].forEach(i=>{const e=$(i);if(e)e.style.display='none'});document.querySelectorAll('.addt').forEach(b=>b.classList.remove('on'));if(open){d.style.display='flex';$('srcDiscB').classList.add('on');if(d.style.display==='flex')$('discQ').focus()}};
  $('srcDisc').onsubmit=e=>{e.preventDefault();const q=($('discQ').value||'').trim();if(q)discover(q)};
  const dz=$('info');if(dz&&!dz._dz){dz._dz=1;dz.addEventListener('dragover',e=>{if(view==='src'){e.preventDefault();dz.style.outline='2px dashed #F4B8D0'}});dz.addEventListener('dragleave',()=>{dz.style.outline=''});dz.addEventListener('drop',e=>{if(view!=='src')return;e.preventDefault();dz.style.outline='';const fl=e.dataTransfer.files;if(fl&&fl.length)addFiles([...fl]);else{const u=(e.dataTransfer.getData('text/uri-list')||e.dataTransfer.getData('text/plain')||'').trim();if(u)(ytId(u)?($('ytU').value=u,addYT(false)):addAnyLink(u,'',''))}})}
  $('srcYtB').onclick=()=>{const d=$('srcYt'),open=d.style.display!=='flex';['srcDisc','srcYt','srcPaste'].forEach(i=>{const e=$(i);if(e)e.style.display='none'});document.querySelectorAll('.addt').forEach(b=>b.classList.remove('on'));if(open){d.style.display='flex';$('srcYtB').classList.add('on');if(d.style.display==='flex')$('ytU').focus()}};
  $('ytAdd').onclick=()=>addYT(false);
  $('srcPasteB').onclick=()=>{const d=$('srcPaste'),open=d.style.display!=='flex';['srcDisc','srcYt','srcPaste'].forEach(i=>{const e=$(i);if(e)e.style.display='none'});document.querySelectorAll('.addt').forEach(b=>b.classList.remove('on'));if(open){d.style.display='flex';$('srcPasteB').classList.add('on');}};
  $('srcPAdd').onclick=()=>{const t=($('srcPT').value||'').trim();if(!t)return;addSource({name:($('srcPN').value||'').trim()||'نص ملصوق',kind:'txt',pages:[{p:1,text:t}]})};
  info.querySelectorAll('[data-on]').forEach(c=>c.onchange=()=>{const x=SRC.sources.find(y=>y.id==c.dataset.on);if(x){x.on=c.checked;srcSave()}});
  info.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{const x=SRC.sources.find(y=>y.id==b.dataset.play);if(x)vOpen(x,0)});
  info.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{SRC.sources=SRC.sources.filter(y=>y.id!=b.dataset.del);srcSave();srcPanel('انحذف المصدر.')});
  info.querySelectorAll('[data-out]').forEach(b=>b.onclick=()=>showOut(SRC.outs[+b.dataset.out]));
}
const mmss=t=>{t=Math.max(0,Math.round(+t||0));const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s2=t%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s2).padStart(2,'0')};
function ytId(u){
  let t=String(u||'').replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\s]+/g,'');
  for(let i=0;i<3;i++){try{const d=decodeURIComponent(t);if(d===t)break;t=d}catch(e){break}}
  if(/^[A-Za-z0-9_-]{11}$/.test(t))return t;
  if(!/youtu\.?be|youtube/i.test(t))return null;
  const m=t.match(/(?:youtu\.be\/|\/(?:shorts|embed|live|v|e)\/|[?&#](?:v|vi)=)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/i);
  return m?m[1]:null}
function ytWhy(u){const t=String(u||'').trim();if(!t)return'الصقي رابط الفيديو أولاً.';
  if(!/youtu\.?be|youtube/i.test(t))return'هذا الرابط مو من يوتيوب. الصقي رابط فيديو يوتيوب.';
  if(/[?&]list=/.test(t))return'هذا رابط قائمة تشغيل، مو فيديو واحد. افتحي الفيديو اللي تريدينه من القائمة وانسخي رابطه.';
  if(/\/(@|channel\/|c\/|user\/)/.test(t))return'هذا رابط قناة، مو فيديو. افتحي الفيديو نفسه وانسخي رابطه.';
  if(/\/clip\//.test(t))return'روابط المقاطع القصيرة (Clip) ما تنقرا. افتحي الفيديو الأصلي وانسخي رابطه.';
  if(/\/results\?|search_query=/.test(t))return'هذا رابط بحث بيوتيوب. افتحي الفيديو وانسخي رابطه.';
  return'ما گدرت أقرا رقم الفيديو من هذا الرابط. من يوتيوب اضغطي «مشاركة» ثم «نسخ الرابط» والصقيه هنا.'}
function parseTr(txt){
  const L=String(txt).split(/\r?\n/).map(x=>x.trim()).filter(Boolean),ts=/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\s*(.*)$/,segs=[];let cur=null;
  for(const l of L){const m=l.match(ts);if(m){const sec=(+(m[1]||0))*3600+(+m[2])*60+(+m[3]);if(!cur||sec-cur.p>=60){cur={p:sec,text:''};segs.push(cur)}if(m[4])cur.text+=m[4]+' '}else{if(!cur){cur={p:0,text:''};segs.push(cur)}cur.text+=l+' '}}
  return segs.map(x=>({p:x.p,text:x.text.trim()})).filter(x=>x.text);
}
async function addAnyLink(u,name,txt){const m=$('srcMsg');
  if(!/^https?:\/\//i.test(u))u='https://'+u.replace(/^\/+/,'');
  let host='';try{host=new URL(u).hostname.replace(/^www\./,'')}catch(e){}
  if(txt){addSource({name:name||host||'رابط',kind:'web',url:/^https:\/\//.test(u)?u:undefined,pages:[{p:1,text:txt}]});return}
  m.textContent='مايا تدوّر عن هذا الرابط بالويب… (ياخذ دقيقة تقريباً)';
  try{const s=await getSample();if(!s)throw{code:'none'};const lim=s.limits?await s.limits():{};if(!lim.webSearch)throw{code:'noweb'};
    const kind=/youtu/.test(host)?(/list=/.test(u)?'a YouTube playlist':/\/(@|channel|c\/|user)/.test(u)?'a YouTube channel':'a YouTube page'):'a web page';
    const res=await s(`A student added this link to her study sources: ${u} (${kind}). Search the web for this exact page/resource and what it contains (title, author or channel, main topics; for a playlist or channel, the main videos and what each teaches). Then write a detailed study summary in Modern Standard Arabic: first line "العنوان: <title>", then headings and bullet lines starting with "- " with key ideas, definitions and examples. Only describe what your sources say about it; if you cannot find it, write exactly: لم أجد معلومات عن هذا الرابط.`,{webSearch:true,modelTier:'default'});
    const tx=(res.text||'').trim();if(!tx||/لم أجد معلومات/.test(tx))throw{code:'empty'};
    const tl=(tx.match(/العنوان:\s*(.+)/)||[])[1];
    addSource({name:name||(tl?tl.slice(0,60):host||'رابط'),kind:'web',url:/^https:\/\//.test(u)?u:undefined,pages:[{p:1,text:tx}]});
  }catch(e){
    addSource({name:name||host||'رابط',kind:'web',url:/^https:\/\//.test(u)?u:undefined,pages:[{p:1,text:'رابط محفوظ: '+u}]},true);
    m.textContent=e&&e.code==='none'?'الرابط انحفظ ✓. مايا تقرا عنه بعد تسجيل الدخول.':e&&e.code==='noweb'?'الرابط انحفظ ✓، بس البحث بالويب ما متاح هسه. الصقي نص الصفحة بالمربع حتى تقراه مايا.':'الرابط انحفظ ✓. حتى تقراه مايا كامل، الصقي نص الصفحة بالمربع.';srcPanel(m.textContent)}
}
let zipLib=null;async function unzip(f){if(!zipLib){await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});zipLib=window.JSZip}return zipLib.loadAsync(await f.arrayBuffer())}
const xmlText=(x,br)=>x.replace(br||/<\/(?:w:p|a:p|text:p)>/g,'\n').replace(/<w:tab\/>/g,'\t').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/\n{3,}/g,'\n\n').trim();
async function officeText(f){const z=await unzip(f),ext=f.name.split('.').pop().toLowerCase(),pages=[];
  if(ext==='docx'){const x=await z.file('word/document.xml').async('string');const t=xmlText(x);for(let i=0,k=1;i<t.length;i+=3000,k++)pages.push({p:k,text:t.slice(i,i+3000)})}
  else if(ext==='pptx'){const n=Object.keys(z.files).filter(k=>/^ppt\/slides\/slide\d+\.xml$/.test(k)).sort((a,b)=>+a.match(/\d+/)[0]-+b.match(/\d+/)[0]);for(const k of n){const t=xmlText(await z.file(k).async('string'));if(t)pages.push({p:+k.match(/\d+/)[0],text:t})}}
  else if(ext==='xlsx'){const ssf=z.file('xl/sharedStrings.xml'),SS=ssf?(await ssf.async('string')).split(/<\/si>/).map(x=>xmlText(x,/<\/t>/g).replace(/\n/g,'')):[];
    const sh=Object.keys(z.files).filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort((a,b)=>+a.match(/\d+/)[0]-+b.match(/\d+/)[0]);
    for(const k of sh){const x=await z.file(k).async('string'),rows=[];for(const r of x.match(/<row[\s\S]*?<\/row>/g)||[]){const cells=(r.match(/<c\b[\s\S]*?(?:\/>|<\/c>)/g)||[]).map(c=>{const t=(c.match(/\bt="(\w+)"/)||[])[1],v=(c.match(/<v>([\s\S]*?)<\/v>/)||[])[1];if(t==='s')return SS[+v]||'';if(t==='inlineStr')return xmlText(c,/<\/t>/g).replace(/\n/g,'');return v!=null?xmlText(v):''}).filter(Boolean);if(cells.length)rows.push(cells.join(' | '))}
      if(rows.length)pages.push({p:+k.match(/\d+/)[0],text:rows.join('\n')})}}
  else{const c=z.file('content.xml');if(c)pages.push({p:1,text:xmlText(await c.async('string'))})}
  return pages.filter(p=>p.text)}
async function ocrBlobs(blobs,label){const s=await getSample();if(!s)throw{code:'none'};const lim=s.limits?await s.limits():{};if(!lim.images)throw{code:'img'};const out=[];
  for(let i=0;i<blobs.length;i+=4){const part=blobs.slice(i,i+4);const m=$('srcMsg');if(m)m.textContent=`مايا تقرا ${label}… ${Math.min(i+4,blobs.length)} من ${blobs.length}`;
    const res=await s(`These are ${part.length} scanned pages, in order. Transcribe ALL readable text of each page exactly (Arabic or English), keeping headings, lists, equations and labels; describe diagrams briefly in Arabic. Start each page with a line "=== صفحة N ===" where N is 1..${part.length}. Output only the transcription.`,{images:part,modelTier:'default'});
    const bits=(res.text||'').split(/===\s*صفحة\s*\d+\s*===/).map(t=>t.trim()).filter(Boolean);bits.forEach((t,k)=>out.push({p:i+k+1,text:t}))}
  return out}
async function vLookup(x){
  if(x.webNote)return true;if(x._lk)return x._lk;
  x._lk=(async()=>{try{const s=await getSample();if(!s)return false;const lim=s.limits?await s.limits():{};if(lim.webSearch===false)return false;
    const ttl=x.name&&x.name!=='فيديو يوتيوب'?x.name:'',ch=x.channel||'';
    const res=await s(`A student added this YouTube video to her study sources.\nLink: https://www.youtube.com/watch?v=${x.vid}\n${ttl?'Title: '+ttl+'\n':''}${ch?'Channel: '+ch+'\n':''}\nSearch the web for this video (its title, channel, description, chapters, comments or any summary). If you cannot find the video itself, use the title and channel to identify the exact lesson or chapter it covers (for example, the matching lesson in the Iraqi curriculum) and describe what that lesson teaches.\nWrite in clear Modern Standard Arabic:\nالعنوان: <video title>\nالموضوع: <one line: what the video explains>\nthen the main ideas as bullet lines starting with "- ", key terms, and examples.\nIf you inferred the content from the title rather than the video itself, add a last line: (حسب عنوان الفيديو والمنهج)\nIf you truly have nothing, write exactly: لم أجد معلومات عن هذا الفيديو.`,{webSearch:true,modelTier:'default'});
    const tx=(res&&res.text||'').trim();if(!tx||/لم أجد معلومات/.test(tx)||!SRC.sources.includes(x))return false;
    const tl=(tx.match(/العنوان:\s*(.+)/)||[])[1];if(!ttl&&tl)x.name=tl.slice(0,60);
    x.webNote=tx;x.links=(res.sources||[]).filter(z=>/^https:\/\//.test(z.url)).slice(0,6);srcSave();return true}catch(e){return false}finally{}})();
  const ok=await x._lk;if(!ok)x._lk=null;return ok}
async function needContent(){
  if(allChunks().length)return true;
  const vids=SRC.sources.filter(y=>y.on&&y.kind==='yt'&&y.vid&&!y.local);if(!vids.length)return false;
  srcBusy=true;SRC.chat.push({r:'a',t:'لحظة… مايا تدوّر على معلومات هذا الفيديو 🔎',ex:[],tmp:1});chatRender();
  try{await Promise.all(vids.map(vLookup))}finally{SRC.chat=SRC.chat.filter(m=>!m.tmp);srcBusy=false}
  return allChunks().length>0}
async function addYT(web){
  const u=$('ytU').value,id=ytId(u),m=$('srcMsg');
  m.style.color='';if(!id){const t0=String(u||'').trim();if(!t0){m.textContent='الصقي الرابط أولاً.';return}return addAnyLink(t0,($('ytN').value||'').trim(),($('ytT').value||'').trim())}
  const name=($('ytN').value||'').trim();
  if(!web){const t=($('ytT').value||'').trim();if(!t){web=true}else{
    const segs=parseTr(t);addSource({name:name||'فيديو يوتيوب',kind:'yt',vid:id,pages:segs.length?segs:[{p:0,text:t}]});return}}
  const ex=SRC.sources.find(y=>y.vid===id);if(ex){srcPanel(`«${ex.name}» موجود بمصادرج. فتحته بالمربع.`);vOpen(ex,0);return}
  let oe=null;try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id));if(r.ok)oe=await r.json()}catch(e){}
  const ttl=oe&&oe.title?String(oe.title).slice(0,90):'',ch=oe&&oe.author_name?String(oe.author_name).slice(0,60):'';
  const x={name:name||ttl||'فيديو يوتيوب',kind:'yt',vid:id,channel:ch,pages:[{p:0,ph:1,text:'فيديو يوتيوب: '+(ttl||name)+(ch?' · '+ch:'')}]};
  addSource(x,true);srcPanel(`انضاف الفيديو ✓.`);vOpen(x,0);
  if(await vLookup(x)){srcPanel(`مايا لگت معلومات عن «${x.name}» وضافتها.`);if(vCur===x)vOpen(x,0);autoBrief(x)}
}
const VF={};let vCur=null;
function vEnsure(){let b=$('vbox');if(b)return b;b=document.createElement('div');b.id='vbox';b.setAttribute('role','dialog');b.setAttribute('aria-label','مشغّل الفيديو');
  b.innerHTML=`<div class="vh"><b id="vT"></b><button id="vMin" aria-label="تصغير">–</button><button id="vX" aria-label="إغلاق">×</button></div><div class="vb"><div class="vs" id="vS"></div><div class="vbar" id="vBar"></div><div class="vt" id="vL"></div></div>`;
  document.body.appendChild(b);const r=Math.min(innerWidth-20,440),H=Math.min(600,Math.round(innerHeight*.86));b.style.width=r+'px';b.style.height=H+'px';b.style.left=Math.max(10,innerWidth-r-24)+'px';b.style.top=Math.max(8,innerHeight-H-16)+'px';
  $('vX').onclick=()=>{const v=b.querySelector('video');if(v)v.pause();b.classList.remove('on')};
  $('vMin').onclick=()=>b.classList.toggle('min');
  const h=b.querySelector('.vh');let sx,sy,ox,oy,drag=false;
  h.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag=true;sx=e.clientX;sy=e.clientY;ox=b.offsetLeft;oy=b.offsetTop;h.setPointerCapture(e.pointerId)});
  h.addEventListener('pointermove',e=>{if(!drag)return;const W=b.offsetWidth,H=b.offsetHeight;b.style.left=Math.min(innerWidth-60,Math.max(60-W,ox+e.clientX-sx))+'px';b.style.top=Math.min(innerHeight-44,Math.max(0,oy+e.clientY-sy))+'px'});
  const end=()=>{drag=false;try{localStorage.setItem('maya3d:vpos',JSON.stringify([b.style.left,b.style.top,b.style.width,b.style.height]))}catch(e){}};
  h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);
  try{const p=JSON.parse(localStorage.getItem('maya3d:vpos')||'null');if(p){b.style.left=p[0];b.style.top=p[1];if(p[2])b.style.width=p[2];if(p[3])b.style.height=p[3]}}catch(e){}
  new ResizeObserver(()=>{if(b.classList.contains('on'))end()}).observe(b);
  return b}
function vClamp(b){const VW=document.documentElement.clientWidth||innerWidth,VH=document.documentElement.clientHeight||innerHeight,r=b.getBoundingClientRect(),W=Math.min(r.width,VW-16),H=Math.min(r.height,VH-16);b.style.width=W+'px';if(!b.classList.contains('min'))b.style.height=H+'px';
  b.style.left=Math.min(VW-W-8,Math.max(8,r.left))+'px';b.style.top=Math.min(VH-H-8,Math.max(8,r.top))+'px'}
addEventListener('resize',()=>{const b=$('vbox');if(b&&b.classList.contains('on'))vClamp(b)});
let DICT=null;try{window.claude&&window.claude.use&&window.claude.use('dictation').then(d=>{DICT=d}).catch(()=>{})}catch(e){}
let LIS=null;
const CAPOK=!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia)&&!/iPad|iPhone|iPod/.test(navigator.userAgent)&&!(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let CAP=null;
function vBarUI(x){const B=$('vBar');if(!B)return;const v=$('vS').querySelector('video'),yt=!!$('vS').querySelector('#ytF'),stt=!!window.MAYA_STT,lis=LIS&&LIS.x===x,cap=CAP&&CAP.x===x;
  const I={mic:'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',txt:'M4 6h16M4 12h16M4 18h10',paste:'M8 4h8v4H8zM6 6H5v14h14V6h-1M9 13h6M9 17h4',cam:'M4 7h3l2-2h6l2 2h3v12H4zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',ear:'M6 15a6 6 0 1 1 10.5-4c0 3-3 3.5-3 6a2.5 2.5 0 0 1-5 0M9 10a3 3 0 0 1 6 0'};
  let msg='';const btn=[];
  if(v&&stt)btn.push(`<button id="vTr" class="${x._tr?'on':''}">${ic(I.txt)}${x._tr?'مايا تكتب…':'مايا تكتب كلام الفيديو'}</button>`);
  if(yt&&stt&&CAPOK)btn.push(`<button id="vCap" class="${cap?'on':''}">${ic(I.ear)}${cap?'وقّفي واحفظي':'مايا تسمع الفيديو'}</button>`);
  if(DICT&&!stt)btn.push(`<button id="vLis" class="${lis?'on':''}">${ic(I.mic)}${lis?'وقّفي الاستماع واحفظي':'مايا تسمع الفيديو'}</button>`);
  if(yt&&stt&&!CAPOK)btn.push(`<label class="vup">${ic('M12 16V4M7 9l5-5 5 5M5 20h14')}ارفعي تسجيل الفيديو<input type="file" accept="video/*,audio/*" hidden id="vUp"></label>`);
  if(v)btn.push(`<button id="vFr">${ic(I.cam)}حللي مشاهد الفيديو</button>`);
  btn.push(`<button id="vPaste">${ic(I.paste)}الصقي نص الفيديو</button>`);
  const has=x.words&&x.words.length||x.pages.some(p=>!p.ph);
  let h=btn[0]?(/^<[a-z]+ [^>]*class="/.test(btn[0])?btn[0].replace('class="','class="pri '):btn[0].replace(/^<([a-z]+) /,'<$1 class="pri" ')):'';
  if(btn.length>1)h+=`<details class="vmore"><summary>خيارات أخرى ▾</summary><div>${btn.slice(1).join('')}</div></details>`;
  if(cap)msg='<span class="vlive">● مايا تسمع صوت الفيديو…</span> شغّلي الفيديو. الكلام يطلع كلمة كلمة ويا وقتها، كل كم ثانية. اضغطي على أي كلمة حتى تشرحها.';
  else if(lis)msg='<span class="vlive">● مايا تسمع من المايكروفون…</span> هذا يناسب صوت الأستاذ بالصف، مو فيديو شغّال على نفس الجهاز.';
  else if(x._tr)msg=x._trMsg||'';
  else if(v&&stt)msg='«مايا تكتب كلام الفيديو» تحوّل صوت الملف لنص بالدقائق، بدون مايكروفون، وتطلّع المفردات المهمة.';
  else if(yt&&stt&&CAPOK)msg='اضغطي «مايا تسمع الفيديو»، وبالنافذة اللي تطلع اختاري <b>هذا التبويب</b> وفعّلي <b>«مشاركة صوت التبويب»</b>، وشغّلي الفيديو. مايا تسمع صوت الفيديو نفسه، مو المايكروفون.';
  else if(yt&&stt)msg='<b>بالآيباد:</b> سجّلي الشاشة وانتي تشغّلين الفيديو (مركز التحكم ← ⏺)، وبعدين اضغطي «ارفعي تسجيل الفيديو». مايا تطلّع كل كلمة بثانيتها.';
  else if(yt)msg='بالآيباد ما ينسمع صوت يوتيوب من داخل الصفحة. سجّلي الشاشة وانتي تشغّلين الفيديو، وارفعي التسجيل.';
  else msg='الصقي نص الفيديو أو ارفعي ملف الفيديو حتى تتعلّمه مايا.';
  B.innerHTML=h+`<div class="vm" id="vMsg">${msg}</div>`;
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
  const up=$('vUp');if(up)up.onchange=e=>{const f=e.target.files[0];if(!f)return;VF[x.vid+'_rec']=URL.createObjectURL(f);const nx={name:x.name+' (تسجيل)',kind:'yt',vid:x.vid+'_rec',local:1,isAudio:/^audio\//.test(f.type),pages:[{p:0,ph:1,text:'تسجيل فيديو: '+x.name}]};addSource(nx,true);vOpen(nx,0);setTimeout(()=>{const vv=$('vS').querySelector('video');if(vv)vv.addEventListener('loadeddata',()=>vTranscribe(nx,vv),{once:true})},80)};
  on('vTr',()=>{if(!x._tr)vTranscribe(x,v)});on('vCap',()=>vCapture(x));on('vFr',()=>vFrames(x,v));on('vPaste',()=>vPasteUI(x));on('vLis',()=>vListen(x))}
function wavChunk(f32,sr){const n=f32.length,b=new ArrayBuffer(44+n*2),d=new DataView(b),W=(o,t)=>{for(let i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))};
  W(0,'RIFF');d.setUint32(4,36+n*2,true);W(8,'WAVE');W(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);W(36,'data');d.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){const v=Math.max(-1,Math.min(1,f32[i]));d.setInt16(44+i*2,v<0?v*0x8000:v*0x7fff,true)}return new Blob([b],{type:'audio/wav'})}
function segsToPages(segs){const out=[];let cur=null;for(const g of segs){if(!cur||g.start-cur.p>=60){cur={p:Math.floor(g.start),text:''};out.push(cur)}cur.text+=g.text+' '}return out.map(p=>({p:p.p,text:p.text.trim()}))}
function vSaveSegs(x,segs,how,words){if(words&&words.length)vAddWords(x,words);if(!segs.length){srcPanel('ما طلع كلام واضح من الصوت.');return}
  const add=segsToPages(segs);x.pages=x.pages.filter(p=>!p.ph&&!/من الجهاز\./.test(p.text));
  x.pages=[...x.pages.filter(p=>!add.some(a=>Math.abs(a.p-p.p)<30)),...add].sort((a,b)=>a.p-b.p);x.kind='yt';delete x.terms;srcSave();
  srcPanel(`مايا ${how} وحفظت ${add.length} مقطع بالدقائق ✓`);if(vCur===x){if(x.words&&x.words.length){vWordsUI(x);vTermsUI(x);vTerms(x)}else vOpen(x,0)}autoBrief(x)}
async function vTranscribe(x,v){const url=VF[x.vid];if(!url)return;x._tr=1;const set=t=>{x._trMsg=t;const m=$('vMsg');if(m&&vCur===x)m.textContent=t};vBarUI(x);
  try{set('مايا تقرا صوت الملف…');const buf=await (await fetch(url)).arrayBuffer();const AC=window.AudioContext||window.webkitAudioContext;let ac;try{ac=new AC({sampleRate:16000})}catch(e){ac=new AC()}
    const ab=await new Promise((ok,no)=>{const p=ac.decodeAudioData(buf,ok,no);if(p&&p.then)p.then(ok,no)});const sr=ab.sampleRate,ch=ab.numberOfChannels,N=ab.length;
    const step=sr===16000?1:sr/16000,M=Math.floor(N/step),mono=new Float32Array(M),chs=[...Array(ch)].map((_,c)=>ab.getChannelData(c));
    for(let i=0;i<M;i++){const k=Math.floor(i*step);let s2=0;for(let c=0;c<ch;c++)s2+=chs[c][k];mono[i]=s2/ch}try{ac.close()}catch(e){}
    const cuts=[0];{let p=16000*30;while(p<M){cuts.push(p);p+=16000*120}}cuts.push(M);const parts=cuts.length-1,segs=[];let done=0;
    const one=async i=>{const j=await window.MAYA_STT(wavChunk(mono.subarray(cuts[i],cuts[i+1]),16000),cuts[i]/16000,'ar');segs.push(...(j.segments||[]));if(j.words&&j.words.length){vAddWords(x,j.words);if(vCur===x)vWordsUI(x)}done++;set(`مايا تكتب كلام الفيديو… ${Math.round(done/parts*100)}% (تگدرين تشغّلين الفيديو هسه)`)};
    set('مايا تكتب كلام الفيديو… 0%');await one(0);if(x.words&&x.words.length&&vCur===x){vTermsUI(x)}
    let next=1;const worker=async()=>{while(next<parts){const i=next++;await one(i)}};await Promise.all([worker(),worker()]);segs.sort((p,q)=>p.start-q.start);
    vSaveSegs(x,segs,'كتبت كلام الفيديو',[])}
  catch(e){set(e&&e.code==='not_granted'?'سجّلي دخول أول.':e&&e.code==='no_key'?'تحويل الصوت لنص ينتظر مفتاحه بالخادم.':e&&e.code==='rate_limited'?'وصلتي للحد اليومي.':'ما گدرت أقرا صوت هذا الملف. جرّبي ملف MP4 أو MP3.')}
  finally{delete x._tr;if(vCur===x)vBarUI(x)}}
async function vCapture(x){
  if(CAP){const c=CAP;CAP=null;try{c.rec.state!=='inactive'&&c.rec.stop()}catch(e){}c.stream.getTracks().forEach(t=>t.stop());await c.flushP;vSaveSegs(x,c.segs,'سمعت صوت الفيديو',[]);vBarUI(x);return}
  let stream;try{stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true,preferCurrentTab:true,selfBrowserSurface:'include',systemAudio:'include'})}catch(e){const m=$('vMsg');if(m)m.textContent='ما انعطت موافقة لمشاركة التبويب.';return}
  const at=stream.getAudioTracks();if(!at.length){stream.getTracks().forEach(t=>t.stop());const m=$('vMsg');if(m)m.textContent='ما وصل صوت. عيدي واختاري هذا التبويب، وفعّلي «مشاركة صوت التبويب».';return}
  const as=new MediaStream(at),mt=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||'';
  const c={x,stream,segs:[],flushP:Promise.resolve(),t0:performance.now(),rec:null};CAP=c;
  const cycle=()=>{if(CAP!==c)return;const off=window.__ytT!=null?window.__ytT:(performance.now()-c.t0)/1000,chunks=[];const rec=new MediaRecorder(as,mt?{mimeType:mt}:{});c.rec=rec;
    rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
    rec.onstop=()=>{const blob=new Blob(chunks,{type:(mt||'audio/webm').split(';')[0]});if(blob.size>2000)window.MAYA_STT(blob,off,'ar').then(j=>{c.segs.push(...(j.segments||[]));if(j.words&&j.words.length){vAddWords(x,j.words);srcSave();if(vCur===x)vWordsUI(x)}}).catch(()=>{});if(CAP===c)cycle()};
    rec.start();setTimeout(()=>{try{rec.state!=='inactive'&&rec.stop()}catch(e){}},10000)};
  at[0].addEventListener('ended',()=>{if(CAP===c)vCapture(x)});cycle();vBarUI(x)}
function vPasteUI(x){const L=$('vL');L.innerHTML=`<div style="display:block;padding:4px;cursor:default"><textarea id="vPT" rows="6" placeholder="الصقي نص الفيديو هنا مع الأوقات (0:00 …)" style="width:100%;border-radius:10px;border:1px solid #3A3145;background:#120E18;color:#F1E9F8;padding:8px;font:inherit;font-size:14px;line-height:1.7"></textarea><button id="vPS" style="margin-top:6px;height:40px;width:100%;border:0;border-radius:10px;background:#F4B8D0;color:#2A1630;font:inherit;font-weight:700;cursor:pointer">احفظي النص ومايا تتعلّمه</button></div>`;
  const ta=$('vPT');ta.focus();$('vPS').onclick=()=>{const t=(ta.value||'').trim();if(!t)return;const segs=parseTr(t);x.pages=(segs.length?segs:[{p:0,text:t}]);x.kind='yt';delete x.terms;srcSave();srcPanel(`انحفظ نص «${x.name}» ✓`);vOpen(x,0);autoBrief(x)}}
function vListen(x){
  if(LIS){const L0=LIS;LIS=null;try{DICT&&DICT.stop().catch(()=>{})}catch(e){}setTimeout(()=>vSaveHeard(L0),600);vBarUI(L0.x);return}
  if(!DICT){$('vMsg').textContent='الاستماع ما مدعوم بهذا المتصفح. الصقي نص الفيديو بدالها.';return}
  const v=$('vS').querySelector('video');
  LIS={x,t0:performance.now(),off:v?null:0,v,lines:[],partial:'',live:false};
  const p=DICT.start();if(p&&p.catch)p.catch(e=>{const m=$('vMsg');LIS=null;vBarUI(x);if(m)m.textContent=e&&e.code==='not_granted'?'ما انعطت موافقة للمايكروفون.':'ما گدرت أبدي الاستماع. جرّبي مرة ثانية.'});
  if(!DICT._maya){DICT._maya=1;
    DICT.onFinal(({text})=>{if(!LIS||!text)return;const t=LIS.v?LIS.v.currentTime:(window.__ytT!=null?window.__ytT:(performance.now()-LIS.t0)/1000);LIS.lines.push({t,text});LIS.partial='';vLiveUI()});
    DICT.onPartial(({text})=>{if(!LIS)return;LIS.partial=text||'';vLiveUI()});
    DICT.onState(({state,reason})=>{if(!LIS)return;if(state==='listening'){LIS.live=true;const m=$('vMsg');if(m)m.innerHTML='<span class="vlive">● مايا تسمع هسه…</span> شغّلي الفيديو. إذا الكلام ما يطلع تحت خلال ثواني، شوفي الملاحظة.';return}
      if(state==='idle'&&LIS.live&&reason!=='stopped'){const L0=LIS;LIS=null;const why=reason==='hidden'?'الاستماع وقف لأن صفحة MAYA اختفت عن الشاشة. خلّيها ظاهرة وشغّلي الفيديو بنافذة جنبها أو من الموبايل.':reason==='viewer_stopped'?'':null;vSaveHeard(L0,why);vBarUI(L0.x)}})}
  vBarUI(x);vLiveUI()}
function vLiveUI(){if(!LIS)return;const L=$('vL');if(!L)return;
  L.innerHTML=LIS.lines.slice(-30).map(l=>`<div><span>${mmss(l.t)}</span><p style="margin:0">${esc(l.text)}</p></div>`).join('')+(LIS.partial?`<div style="opacity:.6"><span>…</span><p style="margin:0">${esc(LIS.partial)}</p></div>`:'')+(LIS.lines.length||LIS.partial?'':'<p style="margin:6px;color:#9A8FA6">أنتظر الصوت…</p>');L.scrollTop=L.scrollHeight}
function vSaveHeard(L0,why){const x=L0.x;if(!L0.lines.length&&L0.partial){L0.lines.push({t:L0.v?L0.v.currentTime:(performance.now()-L0.t0)/1000,text:L0.partial})}
  if(!L0.lines.length){const msg=why||'ما وصل صوت الفيديو للمايكروفون. الحاسوب يحذف صوت السماعات من المايك تلقائياً (حتى ما يصير صدى)، فلو الفيديو شغّال على نفس الجهاز ما يتسمع. الحل: شغّلي الفيديو على الموبايل وقرّبيه من الحاسوب، أو نزّلي الفيديو وارفعيه بـ«رفع أي ملف» حتى تحلل مايا مشاهده.';srcPanel(why||'ما وصل صوت الفيديو. التفاصيل والحل بمربع الفيديو.');setTimeout(()=>{const m=$('vMsg');if(m&&vCur===x)m.textContent=msg},50);return}
  const segs=[];let cur=null;for(const l of L0.lines){if(!cur||l.t-cur.p>=60){cur={p:Math.floor(l.t),text:''};segs.push(cur)}cur.text+=l.text+' '}
  x.pages=x.pages.filter(p=>!p.ph&&!/من الجهاز\./.test(p.text));
  const keep=x.kind==='yt'?x.pages.filter(p=>!segs.some(s=>Math.abs(s.p-p.p)<30)):[];
  x.webNote=x.kind==='ytweb'?x.pages.map(p=>p.text).join('\n'):x.webNote;
  x.pages=[...keep,...segs.map(s=>({p:s.p,text:s.text.trim()}))].sort((a,b)=>a.p-b.p);x.kind='yt';delete x.terms;srcSave();
  srcPanel(`مايا سمعت ${L0.lines.length} جملة وحفظتها بالدقائق.`);if(vCur===x)vOpen(x,0);autoBrief(x)}
async function vFrames(x,v){const m=$('vMsg');if(!v||!v.duration){m.textContent='شغّلي الفيديو من جهازج أول.';return}
  try{const s=await getSample();if(!s)throw{code:'none'};const lim=s.limits?await s.limits():{};if(!lim.images)throw{code:'img'};
    const D=v.duration,n=Math.min(10,Math.max(3,Math.ceil(D/45))),ts=[...Array(n)].map((_,i)=>Math.round((i+.5)*D/n)),imgs=[];v.pause();
    const cv=document.createElement('canvas'),W=640;cv.width=W;cv.height=Math.round(W*(v.videoHeight||360)/(v.videoWidth||640));const g=cv.getContext('2d');
    for(let i=0;i<n;i++){m.textContent=`مايا تصوّر المشاهد… ${i+1} من ${n}`;await new Promise(r=>{v.onseeked=r;v.currentTime=ts[i]});g.drawImage(v,0,0,cv.width,cv.height);imgs.push(await new Promise(r=>cv.toBlob(r,'image/jpeg',.82)))}
    m.textContent='مايا تقرا المشاهد…';
    const res=await s(`These are ${n} still frames from a lesson video, in order, taken at these times: ${ts.map(mmss).join(', ')}. For each frame write ONE line in Modern Standard Arabic starting with its time, like "2:15 - ...": describe what is taught on screen (board writing, slide text, equations, diagrams, labels). Copy short texts/equations exactly. If a frame shows nothing educational write "لا محتوى". Output only these lines.`,{images:imgs,modelTier:'default'});
    const lines=(res.text||'').split('\n').map(l=>l.match(/^\s*(?:(\d+):)?(\d{1,2}):(\d{2})\s*[-–:]\s*(.+)$/)).filter(Boolean).map(q=>({p:(+(q[1]||0))*3600+(+q[2])*60+(+q[3]),text:'[على الشاشة] '+q[4].trim()})).filter(l=>!/لا محتوى/.test(l.text));
    if(!lines.length)throw{code:'empty'};
    x.pages=x.pages.filter(p=>!p.ph&&!/من الجهاز\./.test(p.text));if(x.kind!=='yt'){x.webNote=x.pages.map(p=>p.text).join('\n');x.pages=[]}x.kind='yt';x.pages=[...x.pages,...lines].sort((a,b)=>a.p-b.p);srcSave();
    srcPanel(`مايا قرت ${lines.length} مشهد من الفيديو وضافتها للمصدر.`);vOpen(x,0);autoBrief(x)}
  catch(e){m.textContent=e&&e.code==='none'?'سجّلي دخول أول.':e&&e.code==='img'?'قراءة الصور ما متاحة هنا.':e&&e.code==='rate_limited'?'وصلتي للحد هسه. جرّبي بعد شوية.':'ما گدرت أقرا المشاهد. جرّبي مرة ثانية.'}}
window.mayaOpenSource=id=>{const x=SRC.sources.find(y=>y.id===id);if(!x)return false;vOpen(x,0);return true};
function vOpen(x,t){try{const h=store.get('maya3d:home')||{};h.last={id:x.id,at:Date.now()};store.set('maya3d:home',h)}catch(e){}const b=vEnsure();vCur=x;b.classList.add('on');b.classList.remove('min');vClamp(b);setTimeout(()=>vClamp(b),350);b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash');$('vT').textContent=x.name;
  const yurl=`https://www.youtube.com/watch?v=${x.vid}${t?'&t='+Math.round(t)+'s':''}`,S=$('vS');
  S.style.aspectRatio=x.isAudio?'auto':'';S.style.minHeight=x.isAudio?'64px':'';S.style.padding='';if(VF[x.vid]){S.innerHTML='';const v=document.createElement('video');v.controls=true;v.playsInline=true;v.src=VF[x.vid];S.appendChild(v);
    v.addEventListener('loadedmetadata',()=>{v.currentTime=t||0;v.play().catch(()=>{});
      if(!v.videoWidth&&!x.isAudio){const n=document.createElement('div');n.style.cssText='position:absolute;inset:auto 8px 8px 8px;background:rgba(27,19,37,.92);color:#fff;border-radius:10px;padding:8px 10px;font-size:13px;line-height:1.6';n.textContent='الصوت شغّال بس الصورة ما تطلع: صيغة الفيديو (غالباً HEVC/H.265 من الموبايل) ما يقراها المتصفح. حوّليه لـ MP4 (H.264) أو صوّريه بإعداد «الأكثر توافقاً».';S.style.position='relative';S.appendChild(n)}},{once:true});
    v.onerror=()=>{S.innerHTML='<div>ما گدرت أشغّل هذا الملف. جرّبي ملف MP4.</div>'};
    v.ontimeupdate=()=>{const rows=[...$('vL').querySelectorAll('[data-i]')];let k=-1;x.pages.forEach((pg,i)=>{if(pg.p<=v.currentTime)k=i});rows.forEach((r,i)=>r.classList.toggle('cur',i===k))}}
  else if(x.local){S.innerHTML=`<div>اختاري نفس الملف من جهازج حتى يشتغل هنا.<br><label>اختاري الملف<input type="file" accept="video/*,audio/*" hidden id="vFile"></label></div>`;$('vFile').onchange=e=>{const f=e.target.files[0];if(!f)return;VF[x.vid]=URL.createObjectURL(f);vOpen(x,t)}}
  else if(/^[A-Za-z0-9_-]{11}$/.test(x.vid)){S.innerHTML='';S.style.padding='0';const fr=document.createElement('iframe');fr.id='ytF';fr.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';fr.allowFullscreen=true;fr.title=x.name;fr.style.cssText='width:100%;height:100%;border:0;display:block';
    fr.src=`https://www.youtube-nocookie.com/embed/${x.vid}?enablejsapi=1&playsinline=1&rel=0&start=${Math.round(t||0)}&autoplay=${t?1:0}&origin=${encodeURIComponent(location.origin)}`;
    fr.onload=()=>{try{fr.contentWindow.postMessage(JSON.stringify({event:'listening',id:'maya'}),'*')}catch(e){}};S.appendChild(fr)}
  vBarUI(x);
  const L=$('vL');const real=x.pages.filter(p=>!p.ph);L.innerHTML=x.kind==='yt'&&!real.length?`<p style="margin:8px;color:#BDB3C9;line-height:1.8">${x.webNote?esc(x.webNote.slice(0,900)):'هنا يطلع كلام الفيديو بالدقائق بعد ما مايا تسمعه.'}</p>`:x.kind==='yt'?x.pages.map((pg,i)=>`<div data-i="${i}"><span>${mmss(pg.p)}</span><p style="margin:0">${esc(pg.text.slice(0,220))}${pg.text.length>220?'…':''}</p></div>`).join(''):`<p style="margin:6px;color:var(--mute)">${esc(x.pages[0].text.slice(0,900))}</p>`;
  L.querySelectorAll('[data-i]').forEach(r=>r.onclick=()=>{const pg=x.pages[+r.dataset.i],v=S.querySelector('video'),yf=S.querySelector('#ytF');if(v){v.currentTime=pg.p;v.play().catch(()=>{})}else if(yf){try{yf.contentWindow.postMessage(JSON.stringify({event:'command',func:'seekTo',args:[pg.p,true]}),'*');yf.contentWindow.postMessage(JSON.stringify({event:'command',func:'playVideo',args:[]}),'*')}catch(e){}L.querySelectorAll('[data-i]').forEach(q=>q.classList.toggle('cur',q===r))}else vOpen(x,pg.p)});
  if(x.kind==='yt'&&t){const i=x.pages.reduce((a,pg,j)=>pg.p<=t?j:a,0),r=L.querySelectorAll('[data-i]')[i];if(r){r.classList.add('cur');r.scrollIntoView({block:'nearest'})}}
  if(x.words&&x.words.length)vWordsUI(x);
  vTermsUI(x);if(!x.terms)vTerms(x);vFollow(x);
}
function vSeek(x,sec){const S=$('vS');if(!S||vCur!==x)return vOpen(x,sec);const v=S.querySelector('video'),yf=S.querySelector('#ytF');
  if(v){v.currentTime=sec;v.play().catch(()=>{})}else if(yf){try{yf.contentWindow.postMessage(JSON.stringify({event:'command',func:'seekTo',args:[sec,true]}),'*');yf.contentWindow.postMessage(JSON.stringify({event:'command',func:'playVideo',args:[]}),'*')}catch(e){}}}
async function vTerms(x){const txt=x.pages.filter(p=>!p.ph).map(p=>(p.p!=null&&x.kind==='yt'?'['+mmss(p.p)+'] ':'')+p.text).join('\n').slice(0,30000);
  if(x._tb||txt.length<200)return;x._tb=1;if(vCur===x)vTermsUI(x);
  try{const s=await getSample();if(!s)return;
    const r=await s(`From this lesson transcript, pick the 8 to 16 most important study terms a student would want explained (scientific words, concepts, processes, names). Copy each term EXACTLY as it is written in the transcript (same spelling), 1 to 4 words. Reply ONLY with JSON: {"terms":[{"t":"term exactly as in text","g":"very short Arabic gloss, max 8 words"}]}\n\nTranscript:\n${txt}`,{modelTier:'default'});
    const tx=r.text||'',j=JSON.parse(tx.slice(tx.indexOf('{'),tx.lastIndexOf('}')+1));
    const seen=new Set();x.terms=(j.terms||[]).map(z=>({t:String(z&&z.t||'').trim(),g:String(z&&z.g||'').trim()})).filter(z=>z.t&&z.t.length<40&&!seen.has(z.t)&&seen.add(z.t)).slice(0,16);srcSave()}
  catch(e){}finally{delete x._tb;if(vCur===x)vTermsUI(x)}}
function vTermsUI(x){const L=$('vL');if(!L||vCur!==x)return;let T=$('vTerms');
  if(!T){T=document.createElement('div');T.id='vTerms';T.className='vterms';L.prepend(T)}
  if(x._tb&&!x.terms){T.innerHTML='<span class="vth">مايا تطلّع المفردات المهمة…</span>';return}
  if(!x.terms||!x.terms.length){T.innerHTML='';return}
  T.innerHTML='<span class="vth">المفردات · اضغطي على أي وحدة حتى تشرحها مايا من مصادرج</span>'+x.terms.map((z,i)=>`<button class="vtm" data-t="${i}" title="${esc(z.g)}">${esc(z.t)}</button>`).join('');
  const terms=x.terms.map((z,i)=>({i,t:z.t})).sort((a,b)=>b.t.length-a.t.length),alt=terms.map(z=>esc(z.t).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),re=alt?new RegExp(alt,'g'):null;
  L.querySelectorAll('[data-i] p').forEach(p=>{if(!re||p.dataset.dec)return;p.dataset.dec=1;p.innerHTML=p.innerHTML.replace(re,m=>{const z=terms.find(q=>esc(q.t)===m);return z?`<button class="vtm in" data-t="${z.i}">${m}</button>`:m})});
  L.querySelectorAll('.vtm').forEach(b=>b.onclick=e=>{e.stopPropagation();vTerm(x,+b.dataset.t)});vMarkKeys(x)}
function vTerm(x,i){const z=x.terms&&x.terms[i];if(z)vExplain(x,z)}
async function vExplain(x,z){const L=$('vL');let B=$('vExp');
  if(!B){B=document.createElement('div');B.id='vExp';B.className='vexp';const T=$('vTerms');T?T.after(B):L.prepend(B)}
  L.scrollTop=0;x.expl=x.expl||{};
  const show=(o)=>{B.innerHTML=`<div class="vxh"><b>${esc(z.t)}</b><button class="vx0" aria-label="إغلاق الشرح">×</button></div><div class="vxb">${fmt(o.text,o.ex)}</div><div class="vxc" id="vXc"></div>${o.links&&o.links.length?'<div class="vxl"><b>مصادر من الويب:</b>'+o.links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title||l.url)}</a>`).join('')+'</div>':''}<div class="vxa">${z.s!=null?'<button data-a="play">▶ اسمعيها بالفيديو</button>':''}<button data-a="web">ابحثي عن مصادر أكثر بالويب</button><button data-a="nb">أضيفي للدفتر الذكي</button></div>`;
    B.querySelector('.vx0').onclick=()=>B.remove();
    B.querySelectorAll('.cit').forEach(c=>c.onclick=e=>{e.stopPropagation();const q=o.ex[+c.dataset.c-1];if(!q)return;const w=$('vXc');w.innerHTML=`<b>${esc(q.src)}${where(q)?' · '+esc(where(q)):''}</b><br>${esc(q.text.slice(0,500))}${q.text.length>500?'…':''}${q.kind==='yt'&&q.vid===x.vid?` <button class="vlink" data-go="${q.p}">▶ شغّلي من هنا</button>`:''}`;const g=w.querySelector('[data-go]');if(g)g.onclick=()=>vSeek(x,+g.dataset.go)});
    B.querySelector('[data-a=nb]').onclick=()=>toNotebook(z.t,o.text.replace(/\[\d+\]/g,''));
    B.querySelector('[data-a=web]').onclick=()=>run(true);const pl=B.querySelector('[data-a=play]');if(pl)pl.onclick=()=>vSeek(x,Math.max(0,z.s-2))};
  const run=async(web)=>{B.innerHTML=`<div class="vxh"><b>${esc(z.t)}</b></div><div class="vxb" style="color:#BDB3C9">${web?'مايا تدوّر مصادر بالويب…':'مايا تشرح من مصادرج…'}</div>`;
    try{const s=await getSample();if(!s)throw{code:'none'};const ex=pickEx(z.t+' '+(z.g||'')+' '+(z.ctx||''),8,12000);
      const res=await s(`A student tapped the word/term "${z.t}"${z.g?` (${z.g})`:''} while studying a lesson video.${z.ctx?` It was said at ${mmss(z.s)} in: "${z.ctx}". Explain what it means in this lesson.`:''} Explain it in clear, friendly Modern Standard Arabic in 3 to 6 short sentences, then one concrete example, then one line starting with "تذكّري:" with the key point to memorise. Base the explanation on the numbered excerpts from her sources and cite them like [2]. ${web?'Also search the web for reliable educational sources and use them; cite web facts in words (no numbers).':'If the excerpts are not enough, add one short paragraph that starts with "(من خارج المصادر)".'}\n\nExcerpts:\n${exText(ex)}`,{modelTier:'default',webSearch:!!web});
      const o={text:(res.text||'').trim(),ex,links:(res.sources||[]).filter(l=>/^https:\/\//.test(l.url)).slice(0,6)};if(!web&&!z.ctx){x.expl[z.t]=o;srcSave()}show(o)}
    catch(e){B.innerHTML=`<div class="vxh"><b>${esc(z.t)}</b><button class="vx0">×</button></div><div class="vxb">${e&&e.code==='rate_limited'?'وصلتي للحد هسه. جرّبي بعد شوية.':e&&e.code==='none'?'الشرح يشتغل بعد تسجيل الدخول.':'ما گدرت أشرحها هسه. جرّبي مرة ثانية.'}</div>`;B.querySelector('.vx0').onclick=()=>B.remove()}};
  if(!z.ctx&&x.expl[z.t])show(x.expl[z.t]);else run(false)}
const wClean=w=>String(w).replace(/[.,،؛:!؟?"'«»()\[\]]/g,'').trim();
function vWordsUI(x){const L=$('vL');if(!L||vCur!==x)return;const W=x.words;let h='',cur=null,line=[];
  const flush=()=>{if(line.length)h+=`<div class="vwl"><button class="vts" data-s="${cur}">${mmss(cur)}</button><p>${line.join(' ')}</p></div>`;line=[]};
  W.forEach((w,k)=>{if(cur==null||w.s-cur>=8){flush();cur=Math.floor(w.s)}line.push(`<button class="vw" data-k="${k}">${esc(w.w)}</button>`)});flush();
  const keep=[$('vTerms'),$('vExp')].filter(Boolean);L.innerHTML=h||'<p style="margin:8px;color:#BDB3C9">هنا يطلع كلام الفيديو كلمة كلمة.</p>';keep.reverse().forEach(e=>L.prepend(e));
  L.querySelectorAll('.vw').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=+b.dataset.k,w=W[k];if(!w)return;
    L.querySelectorAll('.vw.sel').forEach(q=>q.classList.remove('sel'));b.classList.add('sel');
    vExplain(x,{t:wClean(w.w),g:'',s:w.s,ctx:W.slice(Math.max(0,k-12),k+13).map(q=>q.w).join(' ')})});
  L.querySelectorAll('.vts').forEach(b=>b.onclick=e=>{e.stopPropagation();vSeek(x,+b.dataset.s)});vMarkKeys(x)}
function vMarkKeys(x){const L=$('vL');if(!L||!x.terms||!x.words)return;const keys=x.terms.map(z=>wClean(z.t)).filter(Boolean);
  L.querySelectorAll('.vw').forEach(b=>{const w=wClean(b.textContent);b.classList.toggle('key',!!w&&w.length>1&&keys.some(k=>k===w||k.split(/\s+/).includes(w)))})}
let FOL=null;
function vSub(x,t,k){const S=$('vS');if(!S)return;let c=S.querySelector('.vsub');
  if(!c){c=document.createElement('div');c.className='vsub';S.style.position='relative';S.appendChild(c);c.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;e.stopPropagation();const kk=+b.dataset.k,W=x.words,w=W[kk];if(!w)return;vExplain(x,{t:wClean(w.w),g:'',s:w.s,ctx:W.slice(Math.max(0,kk-12),kk+13).map(q=>q.w).join(' ')})})}
  if(k<0||!x.words[k]||t-x.words[k].s>4){c.style.opacity='0';return}
  let a=k,b=k;while(a>0&&x.words[k].s-x.words[a-1].s<3.2&&k-a<7)a--;while(b<x.words.length-1&&x.words[b+1].s-x.words[k].s<2&&b-k<5)b++;
  const key=a+'-'+b+'-'+k;if(c.dataset.key===key)return;c.dataset.key=key;c.style.opacity='1';
  c.innerHTML=x.words.slice(a,b+1).map((w,i)=>`<button data-k="${a+i}" class="${a+i===k?'on':''}${a+i>k?' next':''}">${esc(w.w)}</button>`).join(' ')}
function vFollow(x){clearInterval(FOL);FOL=setInterval(()=>{if(vCur!==x||!$('vbox')||!$('vbox').classList.contains('on')){return}
  if(!x.words||!x.words.length)return;const v=$('vS')&&$('vS').querySelector('video');const t=v?v.currentTime:window.__ytT;if(t==null)return;
  let lo=0,hi=x.words.length-1,k=-1;while(lo<=hi){const m=(lo+hi)>>1;if(x.words[m].s<=t+.15){k=m;lo=m+1}else hi=m-1}
  vSub(x,t,k);const L=$('vL');if(!L)return;const prev=L.querySelector('.vw.now');const b=k>=0?L.querySelector(`.vw[data-k="${k}"]`):null;
  if(prev&&prev!==b)prev.classList.remove('now');if(b&&!b.classList.contains('now')){b.classList.add('now');if(!L.matches(':hover')&&!$('vExp')){const r=b.getBoundingClientRect(),q=L.getBoundingClientRect();if(r.top<q.top+40||r.bottom>q.bottom-10)b.scrollIntoView({block:'center',behavior:'smooth'})}}},300)}
function vAddWords(x,words){if(!words||!words.length)return;const W=x.words||[];const lo=words[0].s-.05,hi=words[words.length-1].s+.05;
  x.words=[...W.filter(w=>w.s<lo||w.s>hi),...words].sort((a,b)=>a.s-b.s)}
function addSource(x,quiet){x.id=Date.now()+Math.random();x.on=true;SRC.sources.push(x);srcSave();if(x.vid)setTimeout(()=>vOpen(x,0),50);if(quiet)return;
  const len=x.pages.reduce((a,p)=>a+p.text.length,0);
  if((x.kind==='txt'||x.kind==='yt')&&len<300){srcPanel(`انضاف «${x.name}». النص قصير، فمايا تدوّر مصادر عنه بالويب…`);chatRender();discover((x.kind==='yt'?x.name+' ':'')+x.pages.map(p=>p.text).join(' '),true);return}
  srcPanel(`انضاف «${x.name}». مايا هسه تقراه وتكتبلك ملخص بالمحادثة…`);chatRender();autoBrief(x)}
async function discover(topic,auto){
  topic=topic.slice(0,300);const m=$('srcMsg');
  if(srcBusy){setTimeout(()=>discover(topic,auto),1500);return}
  SRC.chat.push({r:'u',t:(auto?'📝 ':'🔎 ')+'دوّري مصادر عن: '+topic});srcBusy=true;chatRender();if(m)m.textContent='مايا تدوّر بالويب… (ياخذ دقيقة تقريباً)';
  try{const s=await getSample();if(!s)throw{code:'none'};const lim=s.limits?await s.limits():{};if(!lim.webSearch)throw{code:'noweb'};
    const res=await s(`A student (Iraqi school or university) wants study sources about: "${topic}". If this is a curriculum name (e.g. an Iraqi grade and subject), find what that curriculum covers. Search the web and pick 3-4 of the best, most reliable pages (official curriculum, textbook, educational sites, encyclopedias). For EACH page write detailed study notes in Modern Standard Arabic (350-600 words): main concepts, definitions, key facts, examples, as lines starting with "- " under short headings. Only include what the page actually says.\nReply with ONLY JSON, no markdown: {"overview":"2-3 Arabic sentences on what the topic covers","sources":[{"title":"Arabic title","url":"https://...","notes":"..."}],"questions":["3 short Arabic study questions"]}`,{webSearch:true,modelTier:'default'});
    const tx=(res.text||'').trim(),j=JSON.parse(tx.slice(tx.indexOf('{'),tx.lastIndexOf('}')+1));
    const okU=new Set((res.sources||[]).map(z=>z.url));const list=(j.sources||[]).filter(z=>z&&z.notes&&z.notes.length>80).slice(0,4);
    if(!list.length)throw{code:'empty'};
    const added=[];for(const z of list){const u=/^https:\/\//.test(z.url||'')&&(okU.size===0||okU.has(z.url))?z.url:((res.sources||[])[0]||{}).url;const o={name:String(z.title||topic).slice(0,70),kind:'web',url:/^https:\/\//.test(u||'')?u:undefined,pages:[{p:1,text:String(z.notes)}]};addSource(o,true);added.push(o)}
    const ex=added.map(o=>({src:o.name,p:1,kind:'web',url:o.url,text:o.pages[0].text}));
    SRC.chat.push({r:'a',t:`**لگيتلج ${added.length} مصادر وضفتها لقائمتج:**\n`+added.map((o,i)=>`- ${o.name} [${i+1}]`).join('\n')+`\n\n**عن شنو الموضوع:** ${j.overview||''}\n\nهسه تگدرين تسأليني، أو تستخدمين الاستوديو: خريطة ذهنية، بطاقات، اختبار…`,ex,qs:(j.questions||[]).slice(0,3)});
    if(m)m.textContent=`انضافت ${added.length} مصادر من الويب.`;srcPanel(`انضافت ${added.length} مصادر من الويب.`)}
  catch(err){SRC.chat.push({r:'a',t:err&&err.code==='none'?'البحث يشتغل بعد تسجيل الدخول.':err&&err.code==='noweb'?'البحث بالويب ما متاح هسه. الصقي نص المحاضرة أو ارفعي PDF.':err&&err.code==='rate_limited'?'وصلتي للحد المسموح هسه. جرّبي بعد شوية.':'ما گدرت ألگى مصادر مناسبة هسه. جرّبي تكتبين الموضوع بشكل أوضح، مثلاً «احياء السادس اعدادي الفصل الأول».',ex:[]});if(m)m.textContent=''}
  finally{srcBusy=false;SRC.chat=SRC.chat.slice(-40);srcSave();chatRender()}
}
async function autoBrief(x){
  if(srcBusy){setTimeout(()=>autoBrief(x),1500);return}
  const ex=[];if(x.webNote)ex.push({src:x.name,p:0,kind:'ytweb',vid:x.vid,url:x.url,text:x.webNote.slice(0,2400)});for(const pg of x.pages){if(pg.ph)continue;const t=pg.text;for(let i=0;i<t.length&&ex.length<16;i+=1100)ex.push({src:x.name,p:pg.p,kind:x.kind,vid:x.vid,url:x.url,text:t.slice(i,i+1200)})}
  const step=Math.max(1,Math.ceil(ex.length/16)),pickd=ex.filter((_,i)=>i%step===0).slice(0,16);
  if(!ex.length){srcBusy=false;return}
  SRC.chat.push({r:'u',t:'📄 أضفت مصدر جديد: '+x.name});srcBusy=true;chatRender();
  try{const s=await getSample();if(!s)throw{code:'none'};
    const res=await s(`You are MAYA, a study assistant. A student just added a new source called "${x.name}". Using ONLY the numbered excerpts, write in friendly Modern Standard Arabic:\n1) One line starting with "**عن شنو هذا المصدر:**" then a 2-3 sentence overview with citations like [2].\n2) A heading line "**أهم الأفكار:**" then 4-6 bullet lines starting with "- ", each with a citation.\n3) Finally a line exactly "QUESTIONS:" followed by 3 short study questions the student could ask about this source, one per line, no numbering, no citations.\n\nExcerpts:\n${exText(pickd)}`,{modelTier:'default'});
    let t=(res.text||'').trim(),qs=[];const k=t.indexOf('QUESTIONS:');if(k>=0){qs=t.slice(k+10).split('\n').map(l=>l.replace(/^[-•*\d.)\s]+/,'').trim()).filter(Boolean).slice(0,3);t=t.slice(0,k).trim()}
    SRC.chat.push({r:'a',t,ex:pickd,qs})}
  catch(err){SRC.chat.push({r:'a',t:err&&err.code==='none'?'المصدر انحفظ ✓. الملخص والمحادثة يشتغلون بعد تسجيل الدخول.':err&&err.code==='rate_limited'?'المصدر انحفظ ✓، بس وصلتي للحد هسه. اسألي عنه بعد شوية.':'المصدر انحفظ ✓، بس ما گدرت أكتب ملخص هسه. اسأليني عنه مباشرة.',ex:[]})}
  finally{srcBusy=false;SRC.chat=SRC.chat.slice(-40);srcSave();chatRender();const c=$('chat');if(c&&c.scrollIntoView)c.scrollIntoView({behavior:'smooth',block:'nearest'})}
}
let pdfLib=null;
async function addFiles(files){
  for(const f of files){
    const m=$('srcMsg');if(m)m.textContent='يقرا «'+f.name+'»…';
    try{
      if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){
        if(!pdfLib){pdfLib=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.min.mjs');pdfLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs'}
        const doc=await pdfLib.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false}).promise,pages=[];
        for(let i=1;i<=Math.min(doc.numPages,300);i++){const pg=await doc.getPage(i),tc=await pg.getTextContent();pages.push({p:i,text:tc.items.map(t=>t.str+(t.hasEOL?'\n':' ')).join('').replace(/[ \t]+/g,' ').trim()});if(m)m.textContent=`يقرا «${f.name}»… صفحة ${i} من ${doc.numPages}`}
        const chars=pages.reduce((a,p)=>a+p.text.length,0);
        if(chars<40){const N=Math.min(doc.numPages,40),blobs=[];for(let i=1;i<=N;i++){if(m)m.textContent=`«${f.name}» مصوّر، مايا تصوّر صفحاته… ${i} من ${N}`;const pg=await doc.getPage(i),vp=pg.getViewport({scale:1.6}),cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;blobs.push(await new Promise(r=>cv.toBlob(r,'image/jpeg',.8)))}
          const pg2=await ocrBlobs(blobs,'الصفحات المصوّرة');addSource({name:f.name.replace(/\.pdf$/i,''),kind:'pdf',pages:pg2});if(doc.numPages>N&&m)m.textContent+=` (قرت أول ${N} صفحة)`;continue}
        addSource({name:f.name.replace(/\.pdf$/i,''),kind:'pdf',pages:pages.filter(p=>p.text)});
      }else if(/^image\//.test(f.type)){
        const s=await getSample();if(!s)throw{code:'none'};
        const res=await s('Transcribe ALL readable text in this image exactly as written (Arabic or English), keeping headings, lists and labels in reading order. If it is a diagram, list its labels and describe briefly what it shows in Arabic. Output only the text.',{images:[f],modelTier:'default'});
        addSource({name:f.name.replace(/\.[^.]+$/,''),kind:'img',pages:[{p:1,text:(res.text||'').trim()}]});
      }else if(/\.(docx|pptx|xlsx|odt|odp|ods)$/i.test(f.name)){const pages=await officeText(f);if(!pages.length)throw{code:'empty'};addSource({name:f.name.replace(/\.[^.]+$/,''),kind:/\.pptx|odp/i.test(f.name)?'pdf':'txt',pages})}
      else if(/^(video|audio)\//.test(f.type)||/\.(mp4|mov|webm|mkv|m4v|mp3|wav|m4a|ogg|aac)$/i.test(f.name)){const vid='local'+Date.now().toString(36);VF[vid]=URL.createObjectURL(f);const isV=/^video\//.test(f.type)||/\.(mp4|mov|webm|mkv|m4v)$/i.test(f.name);
        const x={name:f.name.replace(/\.[^.]+$/,''),kind:'yt',vid,local:1,isAudio:!isV,pages:[{p:0,ph:1,text:isV?'فيديو من الجهاز. اضغطي «مايا تسمع» أو «حللي المشاهد» حتى تقراه مايا.':'تسجيل صوتي من الجهاز. اضغطي «مايا تسمع» وشغّليه بصوت مسموع.'}]};
        addSource(x,true);srcPanel(`انضاف «${x.name}». ${window.MAYA_STT?'مايا هسه تكتب كلامه…':isV?'مايا هسه تحلل مشاهده…':'اضغطي «مايا تسمع» وشغّليه.'}`);vOpen(x,0);
        {const v=$('vS').querySelector('video');if(v)v.addEventListener('loadeddata',()=>{if(window.MAYA_STT)vTranscribe(x,v);else if(isV)vFrames(x,v)},{once:true})}}
      else if(/\.(html?|xml|svg)$/i.test(f.name)||/html|xml/.test(f.type)){const d=new DOMParser().parseFromString(await f.text(),'text/html');d.querySelectorAll('script,style,noscript,template').forEach(e=>e.remove());d.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,tr,br,section,article').forEach(e=>e.append('\n'));addSource({name:f.name.replace(/\.[^.]+$/,''),kind:'txt',pages:[{p:1,text:(d.body?d.body.textContent:'').replace(/[ \t]+/g,' ').replace(/\s*\n\s*/g,'\n').trim()}]})}
      else{const t=(await f.text()).trim(),bad=(t.match(/\uFFFD/g)||[]).length;
        if(t&&bad<t.length*.02)addSource({name:f.name.replace(/\.[^.]+$/,''),kind:'txt',pages:[{p:1,text:t}]});
        else{addSource({name:f.name,kind:'txt',pages:[{p:1,text:'ملف محفوظ: '+f.name}]},true);if(m)m.textContent=`«${f.name}» انحفظ ✓، بس صيغته ما تنقرا كنص. إذا بي صفحات، صوّريها أو حوّليها PDF.`;srcPanel(m?m.textContent:'')}}
    }catch(e){addSource({name:f.name,kind:'txt',pages:[{p:1,text:'ملف محفوظ: '+f.name}]},true);const msg=e&&e.code==='none'?`«${f.name}» انحفظ ✓. مايا تقراه بعد تسجيل الدخول.`:e&&e.code==='img'?`«${f.name}» انحفظ ✓، بس قراءة الصور ما متاحة هسه.`:`«${f.name}» انحفظ ✓، بس ما گدرت أقرا محتواه. جرّبي PDF أو صور للصفحات.`;srcPanel(msg)}
  }
}
function allChunks(){const out=[];for(const x of SRC.sources.filter(y=>y.on)){if(x.webNote)out.push({src:x.name,p:0,kind:'ytweb',vid:x.vid,text:x.webNote.slice(0,2400)});for(const pg of x.pages){if(pg.ph)continue;const t=pg.text;for(let i=0;i<t.length;i+=1100)out.push({src:x.name,p:pg.p,kind:x.kind,vid:x.vid,url:x.url,text:t.slice(i,i+1200)})}}return out}
function pickEx(q,limit=14,budget=26000){
  const ch=allChunks();if(!ch.length)return[];
  const terms=[...new Set(norm(q).split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>2))];
  let sc=ch.map((c,i)=>{const n=norm(c.text);let s=0;for(const w of terms){let k=n.indexOf(w);while(k>=0){s++;k=n.indexOf(w,k+w.length)}}return{c,i,s}});
  let top=sc.filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,limit);
  if(top.length<4){const have=new Set(top.map(x=>x.i)),step=Math.max(1,Math.floor(ch.length/limit));for(let i=0;i<ch.length&&top.length<limit;i+=step)if(!have.has(i))top.push({c:ch[i],i})}
  let tot=0;return top.sort((a,b)=>a.i-b.i).map(x=>x.c).filter(c=>(tot+=c.text.length)<=budget);
}
function spread2(budget=42000){const ch=allChunks();if(!ch.length)return[];const n=Math.max(1,Math.floor(budget/1150));const step=Math.max(1,ch.length/n);const out=[];for(let i=0;i<ch.length&&out.length<n;i+=step)out.push(ch[Math.floor(i)]);return out}
const where=c=>c.kind==='pdf'?'صفحة '+c.p:c.kind==='yt'?'الدقيقة '+mmss(c.p):c.kind==='ytweb'?'ملخص من الويب':'';
const exText=ex=>ex.map((c,i)=>`[${i+1}] (${c.src}${where(c)?'، '+where(c):''}): ${c.text}`).join('\n\n');
function fmt(txt,ex){
  let h=esc(txt).replace(/\[(\d+)\]/g,(m,n)=>ex[n-1]?`<button class="cit" data-c="${n}" title="${esc(ex[n-1].src)} ${esc(where(ex[n-1]))}">${n}</button>`:'');
  h=h.split(/\n/).map(l=>/^\s*[-•]\s+/.test(l)?`<li>${l.replace(/^\s*[-•]\s+/,'')}</li>`:l?`<div>${l}</div>`:'').join('');
  return h.replace(/(<li>[\s\S]*?<\/li>)+/g,m=>`<ul>${m}</ul>`);
}
function chatRender(){
  const el=$('chat');if(!el)return;
  if(!SRC.chat.length){el.innerHTML=`<div class="empty2">${SRC.sources.length?'اسألي أي سؤال عن مصادرك، أو اختاري من الاستوديو فوگ: ملخص صوتي، دليل دراسة، خريطة ذهنية، بطاقات، اختبار…':'ابدي بإضافة مصدر من «مصادري»: PDF أو صور من الكتاب، ملف Word أو عرض، فيديو أو رابط، أو نص ملاحظات.'}</div>`;return}
  el.innerHTML='';
  SRC.chat.forEach((m,mi)=>{const d=document.createElement('div');d.className='msg '+(m.r==='u'?'u':'a');
    if(m.r==='u')d.textContent=m.t;else{d.innerHTML=fmt(m.t,m.ex||[])+`${(m.qs||[]).length?'<div class="sugq">'+m.qs.map((q,qi)=>`<button data-q="${qi}">${esc(q)}</button>`).join('')+'</div>':''}<div class="acts"><button data-nb>أضيفي للدفتر الذكي</button><button data-cp>نسخ</button></div>`;
      d.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{$('askQ').value=m.qs[+b.dataset.q];$('askF').requestSubmit()});
      d.querySelectorAll('.cit').forEach(b=>b.onclick=()=>{const c=m.ex[+b.dataset.c-1];let x=d.querySelector('.exc');if(!x){x=document.createElement('div');x.className='exc';d.insertBefore(x,d.querySelector('.acts'))}x.onclick=e=>{if(e.target.closest('[data-vp]')){const so=SRC.sources.find(y=>y.vid===c.vid);if(so)vOpen(so,c.kind==='yt'?c.p:0)}};x.innerHTML=`<b>${esc(c.src)}${where(c)?' · '+esc(where(c)):''}</b>${c.vid&&/^[A-Za-z0-9_-]{11}$/.test(c.vid)?` · <a href="https://www.youtube.com/watch?v=${c.vid}${c.kind==='yt'?'&t='+Math.round(c.p)+'s':''}" target="_blank" rel="noopener">افتحي على يوتيوب</a> · <button class="vlink" data-vp>▶ شغّليه بالمربع</button>`:''}${c.url&&/^https:\/\//.test(c.url)?` · <a href="${esc(c.url)}" target="_blank" rel="noopener">افتحي المصدر</a>`:''}<br>${esc(c.text.slice(0,600))}${c.text.length>600?'…':''}`});
      d.querySelector('[data-nb]').onclick=()=>toNotebook('من مصادري',m.t.replace(/\[\d+\]/g,''));
      d.querySelector('[data-cp]').onclick=()=>{try{navigator.clipboard.writeText(m.t.replace(/\[\d+\]/g,''))}catch(e){}}}
    el.appendChild(d)});
  if(srcBusy){const d=document.createElement('div');d.className='msg a';d.innerHTML='<span class="pulse" style="background:none;height:auto;display:inline;color:#7A4DB0"><span>مايا تقرا مصادرك…</span></span>';el.appendChild(d)}
  el.scrollTop=el.scrollHeight;
}
$('askF').addEventListener('submit',async e=>{e.preventDefault();const q=($('askQ').value||'').trim();if(!q||srcBusy)return;
  if(!SRC.sources.some(x=>x.on)){srcPanel('ضيفي مصدر أو فعّلي واحد حتى تجاوب مايا منه.');return}
  $('askQ').value='';SRC.chat.push({r:'u',t:q});
  await needContent();const ex=pickEx(q);
  if(!ex.length){SRC.chat.push({r:'a',t:'ما لگيت معلومات كافية عن هذا الفيديو بالنت. حتى أشرحه بالضبط: ارفعي ملف الفيديو أو تسجيل الشاشة، ومايا تكتب كلامه كلمة كلمة 🎬',ex:[]});srcSave();chatRender();return}
  srcBusy=true;chatRender();
  const hist=SRC.chat.slice(-7,-1).map(m=>(m.r==='u'?'الطالبة: ':'مايا: ')+m.t.slice(0,600)).join('\n');
  try{const s=await getSample();if(!s)throw{code:'none'};
    const res=await s(`You are MAYA, a study assistant for a student. Answer the student's question using ONLY the numbered excerpts from her sources. Write clear, friendly Modern Standard Arabic. After each sentence that uses an excerpt, cite it like [3] or [3][5]. Use short paragraphs and bullet lines starting with "- " where useful. If the excerpts do not contain the answer, say so clearly and suggest what to look for; you may explain a term from general knowledge only if you mark it (من خارج المصادر).\n\nRecent conversation:\n${hist||'(none)'}\n\nExcerpts:\n${exText(ex)}\n\nQuestion: ${q}`,{modelTier:'default'});
    SRC.chat.push({r:'a',t:(res.text||'').trim(),ex})}
  catch(err){SRC.chat.push({r:'a',t:err&&err.code==='none'?'المحادثة تشتغل بعد تسجيل الدخول.':err&&err.code==='rate_limited'?'وصلتي للحد المسموح هسه. جرّبي بعد شوية.':'النت ضعيف شوية، اسألي مرة ثانية 🌸',ex:[]})}
  finally{srcBusy=false;SRC.chat=SRC.chat.slice(-40);srcSave();chatRender()}});
$('askQ').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('askF').requestSubmit()}});
function studioBar(){
  $('studio').innerHTML='<button class="nsrc" data-go="1">'+ic('M12 5v14M5 12h14')+'مصادري ('+SRC.sources.length+')</button><span class="lab">الاستوديو</span>'+STUDIO.map(([k,n,d])=>`<button data-s="${k}">${ic(d)}${n}</button>`).join('');
  $('studio').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>makeOut(b.dataset.s));
  const go=$('studio').querySelector('[data-go]');if(go)go.onclick=()=>{const i=$('info');if(i)i.scrollIntoView({behavior:'smooth',block:'start'})};
}
const SPEC={
 audio:`a lively podcast-style conversation between two hosts, "مايا" (female) and "علي" (male), explaining the sources for a student: 14-20 turns, each 1-3 sentences (max 260 characters), friendly Modern Standard Arabic, with an intro, the key ideas with examples, and a short recap. JSON: {"title":"...","lines":[{"s":"مايا","t":"..."},{"s":"علي","t":"..."}]}`,
 guide:`a study guide. JSON: {"title":"...","sections":[{"h":"heading","points":["..."]}],"terms":[{"term":"...","def":"..."}],"questions":[{"q":"...","a":"..."}]} with 3-6 sections, 5-10 terms, 5-8 short-answer questions`,
 faq:`8-12 frequently asked questions a student would ask, with clear answers. JSON: {"title":"...","items":[{"q":"...","a":"..."}]}`,
 brief:`a focused briefing: JSON {"title":"...","summary":"one paragraph","key":["5-8 key points"],"remember":["3-5 things to memorise for the exam"]}`,
 timeline:`a timeline of the events, stages or steps in the sources in order. JSON {"title":"...","events":[{"when":"date, period or step","what":"..."}],"note":"Arabic note if the sources have no chronology"}`,
 mind:`a mind map. JSON {"root":"main topic","children":[{"name":"...","children":[{"name":"...","children":[{"name":"..."}]}]}]} with 3-6 main branches, each with 2-5 sub-branches, names max 30 characters`,
 cards:`12-16 flashcards. JSON {"title":"...","cards":[{"q":"front: a question or term","a":"back: short answer"}]}`,
 quiz:`a multiple-choice quiz of 8-10 questions, each with 4 options and exactly one correct. JSON {"title":"...","questions":[{"q":"...","options":["...","...","...","..."],"answer":0,"why":"short explanation"}]}`,
 table:`a comparison table of the main concepts, types or items in the sources. JSON {"title":"...","head":["...","...","..."],"rows":[["...","...","..."]]} with 3-5 columns and 4-10 rows, short cells`
};
async function makeOut(kind){
  if(srcBusy)return;
  if(!SRC.sources.some(x=>x.on)){srcPanel('ضيفي مصدر أو فعّلي واحد أول.');return}
  if(!allChunks().length&&!(await needContent())){srcPanel('مصادرك بعدها بلا محتوى. للفيديو: ارفعي ملف الفيديو أو تسجيل الشاشة، أو الصقي نصّه. وبعدها الاستوديو يشتغل.');return}
  if(kind==='model'){const ex=spread2(9000);srcBusy=true;openSheet('مجسم 3D','<p>مايا تحدد موضوع مصادرك…</p>');
    try{const s=await getSample();if(!s)throw{code:'none'};const r=await s(`From these study excerpts, name the single main scientific topic that would make the best 3D educational model, in 1-4 Arabic words. Output only the topic.\n\n${exText(ex)}`,{modelTier:'default'});srcBusy=false;closeSheet();leaveSrc();search((r.text||'').trim().slice(0,60))}
    catch(e){srcBusy=false;openSheet('مجسم 3D','<p>ما گدرت أحدد الموضوع. جرّبي «حلّلي» بالأعلى واكتبي الموضوع.</p>')}return}
  const ex=spread2();srcBusy=true;openSheet(STUDIO.find(x=>x[0]===kind)[1],'<div class="pulse" style="height:200px;border-radius:18px;display:grid;place-items:center;color:#7A4DB0;background:radial-gradient(circle,#efe6fa,#fff 70%)"><span>مايا تقرا مصادرك وتجهّز النتيجة… <b id="aiN">0%</b></span></div>');
  try{const s=await getSample();if(!s)throw{code:'none'};
    const res=await s(`You are MAYA, a study assistant. Using ONLY the student's source excerpts below, create ${SPEC[kind]}. All text in clear Modern Standard Arabic, faithful to the sources. Return ONLY the JSON object, no markdown.\n\nExcerpts:\n${exText(ex)}`,{modelTier:'default',onText:({text})=>{const n=$('aiN');if(n)n.textContent=Math.min(99,Math.round(text.length/40))+'%'}});
    const tx=res.text||'',a=tx.indexOf('{'),b=tx.lastIndexOf('}');if(a<0)throw{code:'parse'};const o=JSON.parse(tx.slice(a,b+1));
    const out={kind,title:o.title||o.root||STUDIO.find(x=>x[0]===kind)[1],o,at:Date.now()};SRC.outs.unshift(out);SRC.outs=SRC.outs.slice(0,20);srcSave();srcPanel();showOut(out)}
  catch(e){openSheet('ما كملت',`<p>${e&&e.code==='none'?'الاستوديو يشتغل بعد تسجيل الدخول.':e&&e.code==='rate_limited'?'وصلتي للحد المسموح هسه. جرّبي بعد شوية.':'ما طلعت النتيجة كاملة. جرّبي مرة ثانية.'}</p>`)}
  finally{srcBusy=false}
}
function openSheet(t,h){$('shT').textContent=t;$('shB').innerHTML=h;$('sheet').classList.add('on');$('shNb').style.display='none'}
function closeSheet(){$('sheet').classList.remove('on');if(tts)try{tts.stop()}catch(e){}}
$('shX').onclick=closeSheet;
function outText(out){const o=out.o||{};switch(out.kind){
  case 'audio':return(o.lines||[]).map(l=>l.s+': '+l.t).join('\n');
  case 'guide':return[...(o.sections||[]).map(x=>x.h+'\n'+(x.points||[]).map(p=>'• '+p).join('\n')),...(o.terms||[]).map(t=>t.term+': '+t.def)].join('\n');
  case 'faq':return(o.items||[]).map(x=>'س: '+x.q+'\nج: '+x.a).join('\n');
  case 'brief':return[o.summary,...(o.key||[]).map(k=>'• '+k)].join('\n');
  case 'timeline':return(o.events||[]).map(e=>e.when+' — '+e.what).join('\n');
  case 'cards':return(o.cards||[]).map(c=>c.q+' ← '+c.a).join('\n');
  case 'quiz':return(o.questions||[]).map((q,i)=>(i+1)+'. '+q.q).join('\n');
  case 'table':return[(o.head||[]).join(' | '),...(o.rows||[]).map(r=>r.join(' | '))].join('\n');
  case 'mind':{const w=(n,d)=>'  '.repeat(d)+'• '+n.name+'\n'+(n.children||[]).map(c=>w(c,d+1)).join('');return o.root+'\n'+(o.children||[]).map(c=>w(c,0)).join('')}}return''}
function showOut(out){
  curOut=out;const o=out.o||{};let h='';
  switch(out.kind){
    case 'audio':h=`<div class="row" style="margin-bottom:10px"><button class="btn big" id="podP">تشغيل الحوار</button><button class="btn ghost" id="podS">إيقاف</button></div><span id="podM" style="font-size:13px;color:#6B6275"></span><div class="pod">${(o.lines||[]).map((l,i)=>`<div class="ln" data-l="${i}"><span class="who" style="color:${l.s==='مايا'?'#C9568A':'#2F6FB0'}">${esc(l.s)}:</span>${esc(l.t)}</div>`).join('')}</div>`;break;
    case 'guide':h=(o.sections||[]).map(x=>`<h3>${esc(x.h)}</h3><ul>${(x.points||[]).map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`).join('')+((o.terms||[]).length?`<h3>المصطلحات</h3><table>${o.terms.map(t=>`<tr><th>${esc(t.term)}</th><td>${esc(t.def)}</td></tr>`).join('')}</table>`:'')+((o.questions||[]).length?`<h3>أسئلة للمراجعة</h3>${o.questions.map(q=>`<details><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join('')}`:'');break;
    case 'faq':h=(o.items||[]).map(x=>`<h3>${esc(x.q)}</h3><p>${esc(x.a)}</p>`).join('');break;
    case 'brief':h=`<p>${esc(o.summary||'')}</p><h3>أهم النقاط</h3><ul>${(o.key||[]).map(k=>`<li>${esc(k)}</li>`).join('')}</ul><h3>احفظي للامتحان</h3><ul>${(o.remember||[]).map(k=>`<li>${esc(k)}</li>`).join('')}</ul>`;break;
    case 'timeline':h=(o.events||[]).length?`<div class="tl2">${o.events.map(e=>`<div><b>${esc(e.when)}</b>${esc(e.what)}</div>`).join('')}</div>`:`<p>${esc(o.note||'المصادر ما بيها تسلسل زمني.')}</p>`;break;
    case 'table':h=`<div class="scroll"><table><tr>${(o.head||[]).map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${(o.rows||[]).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;break;
    case 'mind':h=mindSVG(o);break;
    case 'cards':h=`<div id="fcW"></div>`;break;
    case 'quiz':h=`<div id="qzW"></div>`;break;
  }
  openSheet(out.title,h);$('shNb').style.display='';$('shNb').onclick=()=>toNotebook(out.title,outText(out));
  if(out.kind==='audio')podBind(o);if(out.kind==='cards')cardsRun(o.cards||[]);if(out.kind==='quiz')quizRun(o.questions||[]);
}
async function podBind(o){
  const lines=(o.lines||[]).slice(0,30);
  $('podS').onclick=()=>{if(tts)try{tts.stop()}catch(e){}};
  $('podP').onclick=async()=>{tts=await getTTS();if(!tts){$('podM').textContent='الصوت يشتغل بعد تسجيل الدخول.';return}
    try{tts.onLine&&tts.onLine(({id})=>{document.querySelectorAll('.pod .ln').forEach(x=>x.classList.toggle('on',x.dataset.l===String(id)));const c=document.querySelector(`.pod .ln[data-l="${id}"]`);if(c)c.scrollIntoView({block:'nearest',behavior:'smooth'})});
      $('podM').textContent='يشتغل… (مايا صوت، وعلي صوت ثاني)';
      await tts.speak(lines.map((l,i)=>({text:String(l.t).slice(0,1900),voice:l.s==='مايا'?'airy':'rounded',id:String(i),language:'ar'})));$('podM').textContent='خلص الحوار.'}
    catch(e){$('podM').textContent=e&&e.code==='rate_limited'?'استني شوية وجرّبي.':e&&e.code==='not_granted'?'الصوت مطفّي.':'توقف التشغيل.'}};
}
function cardsRun(cards){let i=0,known=0;const W=$('fcW');const draw=()=>{if(!cards.length){W.innerHTML='<p>ما بيها بطاقات.</p>';return}const c=cards[i];
  W.innerHTML=`<div style="text-align:center;color:#6B6275;font-size:13px">بطاقة ${i+1} من ${cards.length} · حفظتي ${known}</div><div class="fc" id="fc" role="button" tabindex="0" aria-label="اقلبي البطاقة"><div class="in"><div class="f">${esc(c.q)}</div><div class="bk">${esc(c.a)}</div></div></div><div class="row" style="justify-content:center"><button class="btn ghost" id="fcB">السابقة</button><button class="btn ghost" id="fcA">ما حفظتها</button><button class="btn" id="fcK">حفظتها</button><button class="btn ghost" id="fcN">التالية</button></div>`;
  const f=$('fc');f.onclick=()=>f.classList.toggle('flip');f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f.classList.toggle('flip')}};
  $('fcB').onclick=()=>{i=(i-1+cards.length)%cards.length;draw()};$('fcN').onclick=()=>{i=(i+1)%cards.length;draw()};
  $('fcK').onclick=()=>{known++;cards.splice(i,1);if(i>=cards.length)i=0;draw()};$('fcA').onclick=()=>{cards.push(cards.splice(i,1)[0]);draw()}};draw()}
function quizRun(qs){let i=0,score=0;const W=$('qzW');const draw=()=>{if(i>=qs.length){W.innerHTML=`<h3>النتيجة: ${score} من ${qs.length}</h3><button class="btn" id="qzR">أعيدي الاختبار</button>`;$('qzR').onclick=()=>{i=0;score=0;draw()};return}
  const q=qs[i];W.innerHTML=`<div style="color:#6B6275;font-size:13px">سؤال ${i+1} من ${qs.length}</div><h3>${esc(q.q)}</h3>${(q.options||[]).map((o,k)=>`<button class="qopt" data-k="${k}">${esc(o)}</button>`).join('')}<div id="qzF"></div>`;
  W.querySelectorAll('.qopt').forEach(b=>b.onclick=()=>{if(W.dataset.done==='1')return;W.dataset.done='1';const k=+b.dataset.k,ok=k===+q.answer;if(ok)score++;b.classList.add(ok?'ok':'no');W.querySelectorAll('.qopt')[+q.answer]?.classList.add('ok');
    $('qzF').innerHTML=`<p><b>${ok?'صح!':'مو صح.'}</b> ${esc(q.why||'')}</p><button class="btn" id="qzN">${i+1<qs.length?'السؤال الجاي':'شوفي النتيجة'}</button>`;$('qzN').onclick=()=>{i++;W.dataset.done='';draw()}})};draw()}
function mindSVG(o){
  const root={name:o.root||'',children:o.children||[]},rows=[];let y=0;
  const lay=(n,d)=>{n.d=d;const ch=(n.children||[]).slice(0,6);n.children=ch;if(!ch.length){n.y=y;y+=42}else{ch.forEach(c=>lay(c,d+1));n.y=(ch[0].y+ch[ch.length-1].y)/2}rows.push(n)};lay(root,0);
  const maxD=Math.max(...rows.map(n=>n.d)),cw=210,W=(maxD+1)*cw+40,H=Math.max(y,60)+20,X=d=>W-30-d*cw;
  const cols=['#7A4DB0','#C9568A','#2F6FB0','#2E8B57','#E8833A','#8B5E3C'];
  let lines='',nodes='';const walk=(n,ci)=>{(n.children||[]).forEach((c,k)=>{const col=n.d===0?cols[k%6]:ci;lines+=`<path d="M${X(n.d)-150} ${n.y+20} C${X(n.d)-180} ${n.y+20} ${X(c.d)+10} ${c.y+20} ${X(c.d)} ${c.y+20}" fill="none" stroke="${col}" stroke-width="2" opacity=".7"/>`;walk(c,col)});
    const t=String(n.name).slice(0,30),col=n.d===0?'#292333':ci;nodes+=`<g><rect x="${X(n.d)-150}" y="${n.y+4}" width="150" height="32" rx="16" fill="${n.d===0?'#F4B8D0':'#fff'}" stroke="${col}" stroke-width="1.5"/><text x="${X(n.d)-75}" y="${n.y+25}" font-size="12.5" text-anchor="middle" fill="#292333" font-family="IBM Plex Sans Arabic, sans-serif" font-weight="${n.d<2?700:400}">${esc(t)}</text></g>`};
  walk(root,'#7A4DB0');
  return `<div class="scroll"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="خريطة ذهنية: ${esc(root.name)}">${lines}${nodes}</svg></div>`;
}
function toNotebook(title,text){
  const e=(o)=>({id:Date.now()+Math.random(),type:'text',x:30,w:356,fs:15,fw:400,color:'#292333',bg:'none',pad:'0',display:'block',lh:'1.75',...o});
  const body=String(text||'').trim(),R=body.slice(0,900),L=body.slice(900,1900);
  const sp={els:[e({pg:'R',y:18,text:String(title).slice(0,40),fs:26,fw:700,color:'#7A4DB0',display:'inline-block',lh:'1.3'}),e({pg:'R',y:70,text:R+(body.length>900&&!L?'…':''),fs:14,lh:'1.8'})]};
  if(L)sp.els.push(e({pg:'L',y:18,text:L+(body.length>1900?'…':''),fs:14,lh:'1.8'}));
  NB.spreads.push(sp);NB.cur=NB.spreads.length-1;nbSave();closeSheet();nbMode();
}

// ---------- notebook ----------
let NB=store.get('maya3d:nb')||{spreads:[{els:[]}],cur:0},nbSel=null,nbBusy=false,nbLvl='مبسط',nbScale=1,nbBase=1,nbZ=1,nbPX=0,nbPY=0,nbFullOn=false,nbStroke=null,nbDragStop=null;const NBZMAX=5;
const nbSave=()=>store.set('maya3d:nb',NB);
const spr=()=>NB.spreads[NB.cur]||(NB.spreads[NB.cur]={els:[]});
function nbMode(){
  leaveStickerOnly();leaveSrc();view='nb';$('nbw').style.display='flex';$('tools').style.display='none';lbls.style.display='none';lines.style.display='none';badge('');ctl.autoRotate=false;sync();
  try{history.replaceState(null,'','#notebook')}catch(e){}
  chips();nbPanel();nbToolsUI();nbRender();
}
function leaveStickerOnly(){if($('stk').style.display==='flex'){$('stk').style.display='none'}}
function leaveNb(){if($('nbw').style.display!=='flex')return;nbFull(false);$('nbw').style.display='none';$('tools').style.display='';lbls.style.display=lines.style.display=showNames?'':'none';if(view==='nb')view='lab';chips()}
function nbPanel(msg){
  const last=store.get('maya3d:nbp')||'';
  info.innerHTML=`<div class="k">MAYA Notebook</div><h1>الدفتر الذكي</h1><p>اكتبي أي موضوع، ومايا تكتب الشرح بصفحتين جداد بعناوين وألوان ورسم بأسماء أجزائه، وكل عنصر تعدّلينه وتسحبينه.</p>
  <label style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--mute)">شنو تحبين تفهمين؟<textarea id="nbP" rows="2" placeholder="مثلاً: اشرحيلي تركيب العين" style="resize:vertical;border-radius:14px;border:1.5px solid var(--line);background:var(--panel);padding:12px;font-size:16px;line-height:1.6;color:var(--ink)">${esc(last)}</textarea></label>
  <div class="parts">${['مبسط','مختصر','مفصل'].map(k=>`<button data-lv="${k}" aria-pressed="${k===nbLvl}">${k}</button>`).join('')}</div>
  <button class="btn big" id="nbGo">${nbBusy?'مايا تكتب…':'اكتبيه بدفتري'}</button>
  <div id="nbSt" class="steps"></div>
  ${msg?`<div class="warn">${esc(msg)}</div>`:''}
  <div class="tip"><b>تعديل:</b> اضغطي على أي نص وعدّليه، واختاري أي عنصر حتى يطلع شريط النقل والتكبير والحذف. على الرسم زر «شرح تفصيلي 3D» يفتح المجسم هنا.</div>
  <div class="row"><button class="btn ghost" id="nbClr">مسح هاي الصفحتين</button><button class="btn ghost" id="nbCp">نسخ نص الصفحتين</button></div><span id="cpm" style="font-size:13px;color:var(--ok);min-height:20px"></span>
  <div class="warn">مايا تكتب وترسم تلقائياً، فراجعي المعلومات والتسميات مع كتابك المنهجي. الدفتر ينحفظ على هذا الجهاز.</div>`;
  info.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{nbLvl=b.dataset.lv;info.querySelectorAll('[data-lv]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
  $('nbGo').onclick=nbWrite;$('nbClr').onclick=()=>{spr().els=[];nbSel=null;nbSave();nbRender()};
  $('nbCp').onclick=()=>copy(spr().els.filter(e=>e.type==='text').map(e=>e.text).join('\n'));
}
function nbSteps(n,thinking){
  const d=[['فهم الموضوع',1],['العنوان والمقدمة',3],['الشرح والمعلومة المهمة',6],['الرسم العلمي',8],['الخطوات والجدول',11]];
  const el=$('nbSt');if(!el)return;
  el.innerHTML=d.map(([l,k],i)=>`<div class="${(thinking&&i===0)?'now':(n>=k||(!thinking&&i===0&&n>0))?'done':(thinking||n<k)&&i===d.findIndex(([,kk])=>n<kk)?'now':''}"><i>${n>=k?'✓':''}</i>${l}</div>`).join('');
}
function nbFit(){
  const d=$('desk'),sp=$('spread');if(!d||!sp)return;nbBase=Math.max(.1,Math.min((d.clientWidth-24)/880,(d.clientHeight-24)/620,nbFullOn?2.4:1.4));nbScale=nbBase*nbZ;
  // keep the notebook inside the desk: centred when it fits, edge to edge when zoomed
  const lx=Math.max(0,(880*nbScale+40-d.clientWidth)/2),ly=Math.max(0,(620*nbScale+40-d.clientHeight)/2);
  nbPX=Math.max(-lx,Math.min(lx,nbPX));nbPY=Math.max(-ly,Math.min(ly,nbPY));
  sp.style.transform=`translate(-50%,-50%) translate(${nbPX}px,${nbPY}px) scale(${nbScale})`;
  const z=$('nbZt');if(z)z.textContent=Math.round(nbZ*100)+'%';const o=$('nbZo'),i=$('nbZi');if(o)o.disabled=nbZ<=1;if(i)i.disabled=nbZ>=NBZMAX;
}
// ---- zoom, pan and full screen. Ink and text live in page coordinates, so they scale and move with the paper.
function nbZoomAt(z,cx,cy){const b=$('desk').getBoundingClientRect(),mx=cx-b.left-b.width/2,my=cy-b.top-b.height/2;z=Math.max(1,Math.min(NBZMAX,z));if(z<1.03)z=1;
  const k=z/nbZ;nbPX=mx-(mx-nbPX)*k;nbPY=my-(my-nbPY)*k;nbZ=z;nbFit()}
function nbZoomBy(f){const b=$('desk').getBoundingClientRect();nbZoomAt(nbZ*f,b.left+b.width/2,b.top+b.height/2)}
function nbFull(on){if(nbFullOn===on)return;nbFullOn=on;$('nbw').classList.toggle('full',on);document.body.classList.toggle('nbfull',on);nbZ=1;nbPX=nbPY=0;$('nbFs').textContent=on?'صغّري الدفتر':'كبّري الدفتر';$('nbFs').setAttribute('aria-pressed',String(on));nbFit()}
$('nbZi').onclick=()=>nbZoomBy(1.35);$('nbZo').onclick=()=>nbZoomBy(1/1.35);
$('nbZt').onclick=()=>{nbZ=1;nbPX=nbPY=0;nbFit()};
$('nbFs').onclick=()=>nbFull(!nbFullOn);
addEventListener('keydown',e=>{if(e.key==='Escape'&&nbFullOn&&!nbMenu)nbFull(false)});
(function(){
  const d=$('desk'),P=new Map();let g=null,penSeen=false,penOn=false;
  const mid=()=>{const [a,b]=[...P.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y))}};
  d.addEventListener('pointerdown',e=>{
    if(e.pointerType==='pen'){penSeen=penOn=true;P.clear();g=null;return}
    if(e.pointerType!=='touch'||flipping)return;
    if(e.isPrimary)P.clear();
    if(penOn){e.stopPropagation();e.preventDefault();return}          // palm resting while the pencil writes
    P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.size===2){if(nbStroke)nbStroke.interrupt();if(nbDragStop)nbDragStop();const m=mid();g={k:'pinch',d:m.d,z:nbZ,x:m.x,y:m.y};e.stopPropagation();e.preventDefault();return}
    if(P.size>2){e.stopPropagation();e.preventDefault();return}
    if(e.target.closest('.corner,button'))return;
    if(nbTool!=='select'){if(penSeen){g={k:'pan',x:e.clientX,y:e.clientY};e.stopPropagation();e.preventDefault()}}   // pencil writes, finger moves the page
    else if(nbZ>1&&!e.target.closest('.el'))g={k:'pan',x:e.clientX,y:e.clientY};
  },true);
  addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;if(!g)return;
    if(g.k==='pinch'&&P.size>=2){const m=mid();nbPX+=m.x-g.x;nbPY+=m.y-g.y;g.x=m.x;g.y=m.y;nbZoomAt(g.z*m.d/g.d,m.x,m.y)}
    else if(g.k==='pan'){nbPX+=e.clientX-g.x;nbPY+=e.clientY-g.y;g.x=e.clientX;g.y=e.clientY;nbFit()}},true);
  const up=e=>{if(e.pointerType==='pen'){penOn=false;return}if(!P.delete(e.pointerId))return;if(!P.size)g=null;else if(g&&P.size===1){const q=[...P.values()][0];g={k:'pan',x:q.x,y:q.y}}};
  addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
  d.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();nbZoomAt(nbZ*Math.exp(-e.deltaY*.01),e.clientX,e.clientY)}else if(nbZ>1){e.preventDefault();nbPX-=e.deltaX;nbPY-=e.deltaY;nbFit()}},{passive:false});
  ['gesturestart','gesturechange'].forEach(t=>d.addEventListener(t,e=>e.preventDefault()));   // stop Safari zooming the whole site
  d.addEventListener('scroll',()=>{d.scrollTop=d.scrollLeft=0});   // focusing a text box must not shift the desk
})();
new ResizeObserver(nbFit).observe($('desk'));
new ResizeObserver(()=>document.documentElement.style.setProperty('--hh',document.querySelector('.top').offsetHeight+'px')).observe(document.querySelector('.top'));
const INKC=['#292333','#2F3A8C','#2F6FB0','#2E8B57','#7A4DB0','#C9568A','#D64545','#E8833A','#E3B341','#8B5E3C','#6B6275','#FFFFFF'];
const PENC=['#1F1A24','#2F3A8C','#1E6FD9','#0F8A7E','#2E8B57','#6A3FB5','#C2185B','#E0457B','#D32F2F','#F57C00','#8D6E63','#607D8B'];
const WOODC=['#C0392B','#E67E22','#F1C40F','#A3C644','#27AE60','#16A085','#2980B9','#5D6DD8','#8E44AD','#D980A0','#8B5A2B','#4A4A4A'];
const WATERC=['#E57373','#FFB74D','#FFF176','#AED581','#4DB6AC','#64B5F6','#7986CB','#BA68C8','#F48FB1','#A1887F','#90A4AE','#4DD0E1'];
const HLC=['none','#FFF176','#F9C6DA','#C8E6C9','#BBDEFB','#E1D5F7','#FFD8B0'];
const HLINK=['#FFF176','#FF8FB8','#B9F6CA','#80D8FF','#D1B3FF','#FFC27A'];
const ICO={select:'M5 3l14 8-6 2-2 6z',pen:'M4 20l4-1 11-11-3-3L5 16z',pencil:'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',hl:'M9 15l-3 5h6l1-2M9 15l8-8 3 3-8 8z',wood:'M5 19l3-1 10-10-2-2L6 16zM14 6l2 2M4 21h7',water:'M7 14c0-4 5-9 5-9s5 5 5 9a5 5 0 0 1-10 0zM10 15a2 2 0 0 0 2 2',ruler:'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',compass:'M12 3v3M12 6l-6 15M12 6l6 15M8 15h8',protractor:'M3 18a9 9 0 0 1 18 0zM12 18l5-7',tri:'M4 20V5l15 15z',rect:'M4 6h16v12H4z',circle:'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16',arrow:'M4 20L19 5M11 5h8v8',eraser:'M8 20h12M4 15l9-9 6 6-7 7H8z',undo:'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',redo:'M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h3'};
const NAME={select:'تحديد',pen:'قلم حبر',pencil:'قلم رصاص',hl:'قلم تأشير',wood:'ألوان خشبية',water:'ألوان مائية',ruler:'مسطرة',compass:'فرجال',protractor:'منقلة',tri:'مثلث قائم',rect:'مستطيل',circle:'دائرة',arrow:'سهم',eraser:'ممحاة'};
const GEO=['ruler','compass','protractor','tri','rect','circle','arrow'];
const TSIZE={pen:3,pencil:2,hl:18,wood:5,water:22,ruler:2.5,compass:2.5,protractor:2.5,tri:2.5,rect:2.5,circle:2.5,arrow:2.5,eraser:16};
let nbTool='select',nbCol='#2F3A8C',nbSize=null,nbMenu=null,nbRedo=[];
const ic=d=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const grp=t=>t==='select'||t==='eraser'?t:GEO.includes(t)?'geo':(t==='wood'||t==='water')?'col':'pens';
function nbToolsUI(){
  const el=$('nbtools');if(!el)return;const sz=nbSize??TSIZE[nbTool]??3,g=grp(nbTool);
  const gb=(id,label,icon,dot)=>`<span style="position:relative"><button class="tl" data-g="${id}" aria-expanded="${nbMenu===id}" aria-pressed="${g===id}">${ic(icon)}${label}${dot?`<span class="dotc" style="background:${nbCol}"></span>`:''}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>${nbMenu===id?menu(id):''}</span>`;
  el.innerHTML=`<button class="tl" data-t="select" aria-pressed="${nbTool==='select'}">${ic(ICO.select)}تحديد</button>
  ${gb('pens','الأقلام',ICO[g==='pens'?nbTool:'pen'],g==='pens')}
  ${gb('col','الألوان',ICO[g==='col'?nbTool:'wood'],g==='col')}
  ${gb('geo','الأدوات الهندسية',ICO[g==='geo'?nbTool:'ruler'],false)}
  <button class="tl" data-t="eraser" aria-pressed="${nbTool==='eraser'}">${ic(ICO.eraser)}ممحاة</button>
  <span class="sep"></span>
  <button class="tl" id="nbUndo" aria-label="تراجع">${ic(ICO.undo)}تراجع</button><button class="tl" id="nbRedo" aria-label="إعادة">${ic(ICO.redo)}إعادة</button>
  <span class="sep"></span><label>السُمك <input type="range" id="nbSz" min="1" max="40" step="0.5" value="${sz}"></label>
  <span class="cur">${esc(NAME[nbTool]||'')}</span>`;
  el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
  el.querySelectorAll('[data-g]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();nbMenu=nbMenu===b.dataset.g?null:b.dataset.g;nbToolsUI()});
  el.querySelectorAll('.menu [data-mt]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();setTool(b.dataset.mt,b.dataset.mc,true)});
  el.querySelectorAll('.menu').forEach(m=>m.onclick=ev=>ev.stopPropagation());
  $('nbSz').oninput=e=>{nbSize=+e.target.value};
  $('nbUndo').onclick=nbUndo;$('nbRedo').onclick=nbRedoFn;
}
function menu(id){
  const sw=(t,arr)=>`<div class="mrow">${arr.map(c=>`<button class="sw" data-mt="${t}" data-mc="${c}" aria-label="${NAME[t]} ${c}" aria-pressed="${nbTool===t&&nbCol===c}" style="background:${c}"></button>`).join('')}</div>`;
  const kind=t=>`<button class="mk" data-mt="${t}" aria-pressed="${nbTool===t}">${ic(ICO[t])}${NAME[t]}</button>`;
  if(id==='pens')return `<div class="menu"><div class="mt">نوع القلم</div><div class="mrow">${kind('pen')}${kind('pencil')}${kind('hl')}</div><div class="mt">أقلام حبر ملوّنة</div>${sw('pen',PENC)}<div class="mt">أقلام تأشير</div>${sw('hl',HLINK)}<div class="mt">رصاص</div>${sw('pencil',['#4A4552','#7A7480','#2F3A8C','#8B5E3C'])}</div>`;
  if(id==='col')return `<div class="menu"><div class="mt">ألوان خشبية</div>${sw('wood',WOODC)}<div class="mt">ألوان مائية</div>${sw('water',WATERC)}</div>`;
  return `<div class="menu"><div class="mt">الأدوات الهندسية</div><div class="mgrid">${GEO.map(kind).join('')}</div><div class="mt">لون الخط</div>${sw(nbTool&&GEO.includes(nbTool)?nbTool:'ruler',INKC.slice(0,11))}<div class="mh">اسحبي على الصفحة: المسطرة خط مستقيم بالقياس، الفرجال دائرة من المركز، المنقلة تقيس الزاوية.</div></div>`;
}
function setTool(t,c,keepMenu){nbTool=t;if(c)nbCol=c;else if(t==='hl'&&!HLINK.includes(nbCol))nbCol=HLINK[0];else if(t==='water'&&!WATERC.includes(nbCol))nbCol=WATERC[5];else if(t==='wood'&&!WOODC.includes(nbCol))nbCol=WOODC[6];else if((t==='pen'||GEO.includes(t))&&(HLINK.includes(nbCol)||WATERC.includes(nbCol)))nbCol='#2F3A8C';
  nbSize=null;if(t!=='select'){nbSel=null;nbBar();nbFmt()}if(!keepMenu||!c)nbMenu=keepMenu?nbMenu:null;if(c)nbMenu=null;nbToolsUI();nbInkMode()}
document.addEventListener('click',()=>{if(nbMenu){nbMenu=null;nbToolsUI()}});
function nbUndo(){const S=spr();const h=S.hist||[];const side=h.pop();if(!side)return;const st=((S.ink||{})[side]||[]).pop();if(st)nbRedo.push({side,st,cur:NB.cur});nbSave();nbRender()}
function nbRedoFn(){const r=nbRedo.pop();if(!r||r.cur!==NB.cur)return;const S=spr();S.ink=S.ink||{L:[],R:[]};(S.ink[r.side]=S.ink[r.side]||[]).push(r.st);(S.hist=S.hist||[]).push(r.side);nbSave();nbRender()}
function nbInkMode(){document.querySelectorAll('#spread .ink').forEach(sv=>{sv.classList.toggle('on',nbTool!=='select');sv.classList.toggle('er',nbTool==='eraser')})}
function strokeD(pts){if(!pts.length)return'';if(pts.length<3)return'M'+pts.map(q=>q.join(' ')).join(' L ')+' l .1 0';let d='M'+pts[0].join(' ');for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;d+=` Q ${pts[i][0]} ${pts[i][1]} ${mx} ${my}`}return d+' L '+pts[pts.length-1].join(' ')}
function strokeAttrs(k){const st={pencil:'filter="url(#fGrain)" stroke-opacity=".85"',wood:'filter="url(#fGrain)" stroke-opacity=".9"',water:'filter="url(#fWater)" stroke-opacity=".38" style="mix-blend-mode:multiply"',hl:'stroke-opacity=".4" stroke-linecap="square" style="mix-blend-mode:multiply"'};return st[k]||''}
const cm=px=>(px/37.8).toFixed(1);
function geoD(k){
  const [a,b]=[k.pts[0],k.pts[k.pts.length-1]],dx=b[0]-a[0],dy=b[1]-a[1],r=Math.hypot(dx,dy);
  switch(k.t){
    case 'ruler':return{d:`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`};
    case 'compass':case 'circle':{const rr=k.t==='circle'?r/2:r,cx=k.t==='circle'?(a[0]+b[0])/2:a[0],cy=k.t==='circle'?(a[1]+b[1])/2:a[1];return{d:`M${cx-rr} ${cy} a${rr} ${rr} 0 1 0 ${2*rr} 0 a${rr} ${rr} 0 1 0 ${-2*rr} 0`,extra:k.t==='compass'?`<circle cx="${cx}" cy="${cy}" r="2.5" fill="${k.c}"/>`:''}}
    case 'rect':return{d:`M${a[0]} ${a[1]} H${b[0]} V${b[1]} H${a[0]} Z`};
    case 'tri':return{d:`M${a[0]} ${a[1]} L${a[0]} ${b[1]} L${b[0]} ${b[1]} Z`,extra:`<path d="M${a[0]} ${b[1]-12*Math.sign(dy||1)} h${12*Math.sign(dx||1)} v${12*Math.sign(dy||1)}" fill="none" stroke="${k.c}" stroke-width="1.2"/>`};
    case 'arrow':{const ang=Math.atan2(dy,dx),h=10+k.w*2;return{d:`M${a[0]} ${a[1]} L${b[0]} ${b[1]} M${b[0]-h*Math.cos(ang-0.45)} ${b[1]-h*Math.sin(ang-0.45)} L${b[0]} ${b[1]} L${b[0]-h*Math.cos(ang+0.45)} ${b[1]-h*Math.sin(ang+0.45)}`}}
    case 'protractor':{const ang=Math.atan2(-dy,dx),deg=Math.round(Math.abs(ang*180/Math.PI)),rr=Math.max(18,Math.min(40,r*0.4)),ex=a[0]+rr*Math.cos(ang),ey=a[1]-rr*Math.sin(ang),large=0,sw=ang>=0?0:1;
      return{d:`M${a[0]+Math.max(r,30)} ${a[1]} L${a[0]} ${a[1]} L${b[0]} ${b[1]} M${a[0]+rr} ${a[1]} A${rr} ${rr} 0 ${large} ${sw} ${ex} ${ey}`,label:`${deg}°`,lx:a[0]+rr+8,ly:a[1]+(ang>=0?-8:18)}}
  }return{d:strokeD(k.pts)};
}
function strokeSVG(k,i){
  if(GEO.includes(k.t)){const g=geoD(k);return `<g data-i="${i}"><path d="${g.d}" fill="none" stroke="${k.c}" stroke-width="${k.w}" stroke-linecap="round" stroke-linejoin="round"/>${g.extra||''}${g.label?`<text x="${g.lx}" y="${g.ly}" font-size="13" font-weight="700" fill="${k.c}" font-family="IBM Plex Sans Arabic, sans-serif">${g.label}</text>`:''}</g>`}
  return `<g data-i="${i}"><path d="${strokeD(k.pts)}" fill="none" stroke="${k.c}" stroke-width="${k.w}" stroke-linecap="round" stroke-linejoin="round" ${strokeAttrs(k.t)}/></g>`;
}
function inkSVG(side){
  const S=spr(),arr=((S.ink||{})[side])||[];
  return `<svg class="ink" data-ink="${side}" viewBox="0 0 430 620" aria-hidden="true"><defs>
  <filter id="fGrain" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.6 1.3" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
  <filter id="fWater" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="9" result="d"/><feGaussianBlur in="d" stdDeviation="2.2"/></filter></defs>
  ${arr.map(strokeSVG).join('')}</svg>`;
}
function nbInkBind(sv){
  const side=sv.dataset.ink;
  sv.onpointerdown=ev=>{
    if(nbTool==='select'||nbStroke)return;ev.preventDefault();const pid=ev.pointerId;try{sv.setPointerCapture(pid)}catch(e){}
    const pr=nbZ>1.5?100:10,pt=v=>{const r=sv.getBoundingClientRect(),k=r.width/430;return[Math.round((v.clientX-r.left)/k*pr)/pr,Math.round((v.clientY-r.top)/k*pr)/pr]};
    const off=()=>{sv.onpointermove=sv.onpointerup=sv.onpointercancel=null;nbStroke=null};
    const S=spr();S.ink=S.ink||{L:[],R:[]};S.ink[side]=S.ink[side]||[];S.hist=S.hist||[];
    if(nbTool==='eraser'){
      const er=v=>{const hit=document.elementFromPoint(v.clientX,v.clientY),g=hit&&hit.closest&&hit.closest('g[data-i]');if(g&&g.closest('.ink')===sv){const i=+g.dataset.i;S.ink[side].splice(i,1);g.remove();sv.querySelectorAll('g[data-i]').forEach((x,j)=>x.dataset.i=j);S.hist=S.hist.filter((_,j,h)=>true);nbSave()}};
      nbStroke={interrupt:off};er(ev);sv.onpointermove=v=>{if(v.pointerId===pid)er(v)};sv.onpointerup=sv.onpointercancel=v=>{if(v.pointerId===pid)off()};return}
    const geo=GEO.includes(nbTool),st={t:nbTool,c:nbCol,w:nbSize??TSIZE[nbTool],pts:[pt(ev)]};
    const NS='http://www.w3.org/2000/svg',g=document.createElementNS(NS,'g');sv.appendChild(g);
    let band=null;if(geo){band=document.createElementNS(NS,'g');sv.appendChild(band)}
    const draw=()=>{
      const tmp=document.createElement('div');tmp.innerHTML=`<svg xmlns="${NS}">${strokeSVG(st,0)}</svg>`;g.innerHTML=tmp.querySelector('g').innerHTML;
      if(band){const [a,b]=[st.pts[0],st.pts[st.pts.length-1]],len=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
        if(nbTool==='ruler'||nbTool==='arrow')band.innerHTML=`<g transform="translate(${a[0]} ${a[1]}) rotate(${ang})"><rect x="-20" y="-28" width="${len+40}" height="22" rx="4" fill="#F3ECFB" fill-opacity=".85" stroke="#BCA5E8"/>${Array.from({length:Math.floor((len+40)/10)},(_,i)=>`<line x1="${-20+i*10}" y1="-6" x2="${-20+i*10}" y2="${i%5?-12:-18}" stroke="#7A4DB0" stroke-width="1"/>`).join('')}<text x="${len/2}" y="-14" font-size="10" fill="#5E3790" text-anchor="middle">${cm(len)} سم</text></g>`;
        else if(nbTool==='compass')band.innerHTML=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#9568C7" stroke-dasharray="4 4"/><text x="${(a[0]+b[0])/2}" y="${(a[1]+b[1])/2-8}" font-size="11" fill="#5E3790" text-anchor="middle">نصف القطر ${cm(len)} سم</text>`;
        else if(nbTool==='protractor')band.innerHTML=`<path d="M${a[0]-60} ${a[1]} A60 60 0 0 1 ${a[0]+60} ${a[1]} Z" fill="#F3ECFB" fill-opacity=".7" stroke="#BCA5E8"/>${Array.from({length:19},(_,i)=>{const t=Math.PI*i/18;return `<line x1="${a[0]+60*Math.cos(t)}" y1="${a[1]-60*Math.sin(t)}" x2="${a[0]+52*Math.cos(t)}" y2="${a[1]-52*Math.sin(t)}" stroke="#7A4DB0" stroke-width="1"/>`}).join('')}`;
        else band.innerHTML=`<text x="${b[0]+8}" y="${b[1]-8}" font-size="11" fill="#5E3790">${cm(Math.abs(b[0]-a[0]))} × ${cm(Math.abs(b[1]-a[1]))} سم</text>`;}
    };
    draw();
    const t0=Date.now(),keep=()=>{off();if(band)band.remove();S.ink[side].push(st);S.hist.push(side);nbRedo=[];g.dataset.i=S.ink[side].length-1;nbSave()};
    nbStroke={interrupt:()=>{if(Date.now()-t0>350&&st.pts.length>6)return keep();off();g.remove();if(band)band.remove()}};   // first finger of a pinch leaves no mark
    sv.onpointermove=v=>{if(v.pointerId!==pid)return;const q=pt(v);if(geo)st.pts=[st.pts[0],q];else{const l=st.pts[st.pts.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>1.2/nbZ)st.pts.push(q)}draw()};
    sv.onpointerup=sv.onpointercancel=v=>{if(v.pointerId===pid)keep()};
  };
}
function nbFmt(){
  const bar=$('nbfmt');if(!bar)return;const e=spr().els.find(x=>x.id===nbSel);
  if(!e||e.type!=='text'){bar.classList.remove('on');bar.innerHTML='';return}
  bar.classList.add('on');
  const sizes=[12,13,14,15,16,18,20,22,24,28,32,36,40];
  const bgNow=/^#/.test(e.bg)?e.bg:'none';
  bar.innerHTML=`<label>حجم الخط <select id="fSz">${sizes.map(z=>`<option value="${z}" ${z===e.fs?'selected':''}>${z}</option>`).join('')}</select></label>
  <button class="fb" id="fBold" aria-pressed="${e.fw>=700}" aria-label="عريض">B</button><span class="sep"></span>
  <label>لون الخط</label>${INKC.slice(0,11).map(c=>`<button class="sw" data-fc="${c}" aria-label="لون الخط" aria-pressed="${c===e.color}" style="background:${c}"></button>`).join('')}<span class="sep"></span>
  <label>لون التأشير</label>${HLC.map(c=>`<button class="sw${c==='none'?' none':''}" data-fh="${c}" aria-label="${c==='none'?'بدون تأشير':'لون التأشير'}" aria-pressed="${c===bgNow}" ${c==='none'?'':`style="background:${c}"`}></button>`).join('')}<span class="sep"></span>
  <button class="fb" id="fDel" style="color:#B4457A">حذف النص</button>`;
  bar.querySelectorAll('button,select').forEach(x=>x.addEventListener('pointerdown',ev=>{if(x.tagName==='BUTTON')ev.preventDefault()}));
  $('fSz').onchange=ev=>{e.fs=+ev.target.value;nbApply(e)};
  $('fBold').onclick=()=>{e.fw=e.fw>=700?400:700;nbApply(e);nbFmt()};
  bar.querySelectorAll('[data-fc]').forEach(b=>b.onclick=()=>{e.color=b.dataset.fc;nbApply(e);nbFmt()});
  bar.querySelectorAll('[data-fh]').forEach(b=>b.onclick=()=>{const c=b.dataset.fh;e.bg=c==='none'?'none':c;if(c!=='none'&&(e.pad==='0'||!e.pad))e.pad='0 6px';nbApply(e);nbFmt()});
  $('fDel').onclick=()=>nbAct(e,'del');
}
function txStyle(e){return `font-size:${e.fs}px;font-weight:${e.fw};color:${e.color};background:${e.bg};padding:${e.pad};line-height:${e.lh};display:${e.display==='inline-block'?'inline-block':'block'}`}
function nbApply(e){const w=document.querySelector(`.el[data-id="${e.id}"]`);if(!w)return;const t=w.querySelector('.tx');if(t)t.style.cssText=txStyle(e);else w.style.width=e.w+'px';nbSave();nbBar()}
let saveT=0;const nbSaveSoon=()=>{clearTimeout(saveT);saveT=setTimeout(nbSave,400)};
function nbRender(){
  const sp=$('spread'),S=spr(),n=NB.cur;
  sp.innerHTML=`<div class="page l" data-pg="L">${inkSVG('L')}<div class="pn">${n*2+2}</div></div><div class="page r" data-pg="R">${inkSVG('R')}<div class="pn">${n*2+1}</div></div><div class="spine"></div>`;
  for(const e of S.els){
    const pg=sp.querySelector(`[data-pg="${e.pg}"]`);if(!pg)continue;
    const w=document.createElement('div');w.className='el'+(nbSel===e.id?' sel':'');w.style.cssText=`left:${e.x}px;top:${e.y}px;width:${e.w}px`;w.dataset.id=e.id;
    w.addEventListener('pointerdown',()=>{if(nbTool==='select')nbPick(e.id)});
    if(e.type==='text'){const t=document.createElement('div');t.className='tx';t.dataset.ph='اكتبي هنا…';t.contentEditable='true';t.spellcheck=false;t.textContent=e.text;t.style.cssText=txStyle(e);
      const box=document.createElement('div');box.style.textAlign='right';box.style.direction='rtl';box.appendChild(t);w.appendChild(box);
      t.oninput=()=>{e.text=t.innerText;nbSaveSoon()};t.onfocus=()=>nbPick(e.id);t.onblur=()=>{e.text=t.innerText;nbSave()}}
    else if(e.type==='img'){const im=new Image();im.alt=e.alt||'رسم';im.src=urlOf(e.svg);im.draggable=false;w.appendChild(im);im.onpointerdown=ev=>{if(nbTool!=='select')return;nbPick(e.id);nbDrag(ev,e)};
      if(e.topic){const b=document.createElement('button');b.className='p3d';b.textContent='شرح تفصيلي 3D';b.onclick=()=>nbTo3D(e.topic);w.appendChild(b)}}
    else if(e.type==='table'){const tb=document.createElement('div');tb.className='tb';e.cells.forEach((c,i)=>{const d=document.createElement('div');d.contentEditable='true';d.textContent=c;d.onfocus=()=>nbPick(e.id);d.oninput=()=>{e.cells[i]=d.innerText;nbSaveSoon()};d.onblur=()=>{e.cells[i]=d.innerText;nbSave()};tb.appendChild(d)});w.appendChild(tb)}
    pg.appendChild(w);
  }
  sp.querySelectorAll('.page').forEach(pg=>pg.addEventListener('pointerdown',ev=>{if(ev.target===pg&&nbSel!=null){nbSel=null;nbBar();nbFmt()}}));
  sp.querySelectorAll('.ink').forEach(nbInkBind);nbInkMode();nbBar();nbFmt();
  if(n<NB.spreads.length-1){const c=document.createElement('button');c.className='corner cl';c.setAttribute('aria-label','اقلبي للصفحة التالية');c.onpointerdown=ev=>nbFlip(1,ev);sp.querySelector('[data-pg="L"]').appendChild(c)}
  if(n>0){const c=document.createElement('button');c.className='corner cr';c.setAttribute('aria-label','ارجعي للصفحة السابقة');c.onpointerdown=ev=>nbFlip(-1,ev);sp.querySelector('[data-pg="R"]').appendChild(c)}
  $('nbPg').textContent=`صفحة ${n*2+1}–${n*2+2} من ${NB.spreads.length*2}`;
  $('nbPrev').disabled=n===0;$('nbNext').disabled=n>=NB.spreads.length-1;nbFit();
}
function nbBar(){
  document.querySelectorAll('#spread .etb').forEach(x=>x.remove());
  document.querySelectorAll('#spread .el').forEach(x=>x.classList.toggle('sel',+x.dataset.id===nbSel));
  const e=spr().els.find(x=>x.id===nbSel),w=e&&document.querySelector(`.el[data-id="${e.id}"]`);if(!w)return;
  const bar=document.createElement('div');bar.className='etb';bar.style.top=e.y>300?'-54px':'calc(100% + 10px)';
  bar.innerHTML=`<button class="mv" aria-label="نقل">${ic('M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3')}</button><button data-a="big" aria-label="تكبير">${ic('M12 5v14M5 12h14')}</button><button data-a="small" aria-label="تصغير">${ic('M5 12h14')}</button><button data-a="del" aria-label="حذف" style="color:#B4457A">${ic('M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13')}</button>`;
  bar.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',ev=>ev.preventDefault()));
  bar.querySelector('.mv').onpointerdown=ev=>nbDrag(ev,e);
  bar.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>nbAct(e,b.dataset.a));
  w.appendChild(bar);
}
function nbPick(id){if(nbSel===id)return;nbSel=id;nbBar();nbFmt()}
function nbDrag(ev,e){ev.preventDefault();ev.stopPropagation();const sx=ev.clientX,sy=ev.clientY,ox=e.x,oy=e.y,w=document.querySelector(`.el[data-id="${e.id}"]`);
  const mv=v=>{e.x=Math.round(ox+(v.clientX-sx)/nbScale);e.y=Math.round(oy+(v.clientY-sy)/nbScale);if(w){w.style.left=e.x+'px';w.style.top=e.y+'px'}};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);nbDragStop=null;nbSave();nbBar()};nbDragStop=up;addEventListener('pointermove',mv);addEventListener('pointerup',up)}
function nbAct(e,a){
  if(a==='del'){spr().els=spr().els.filter(x=>x.id!==e.id);nbSel=null;const w=document.querySelector(`.el[data-id="${e.id}"]`);if(w)w.remove();nbSave();nbFmt();return}
  if(e.type==='text')e.fs=Math.max(11,Math.min(48,e.fs+(a==='big'?2:-2)));else e.w=Math.max(140,Math.min(410,e.w+(a==='big'?30:-30)));
  nbApply(e);nbFmt();
}
$('nbPrev').onclick=()=>nbFlip(-1);
$('nbNext').onclick=()=>nbFlip(1);
$('nbNew').onclick=()=>{NB.spreads.push({els:[]});nbSave();if(NB.cur===NB.spreads.length-2)nbFlip(1);else{NB.cur=NB.spreads.length-1;nbSel=null;nbRender()}};
let flipping=false;
function stat(el){const c=el.cloneNode(true);c.removeAttribute('data-pg');c.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'));c.querySelectorAll('.etb,.p3d,.corner').forEach(x=>x.remove());c.querySelectorAll('.el').forEach(x=>x.classList.remove('sel'));return c}
function nbFlip(dir,ev){
  if(flipping)return;const target=NB.cur+dir;if(target<0||target>=NB.spreads.length)return;
  if(ev){ev.preventDefault();ev.stopPropagation()}
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  if(reduce){NB.cur=target;nbSel=null;nbSave();nbRender();return}
  flipping=true;nbSel=null;nbRender();
  const sp=$('spread'),pg=k=>sp.querySelector(`.page[data-pg="${k}"]`);
  const front=stat(pg(dir>0?'L':'R')),keep=stat(pg(dir>0?'R':'L'));
  NB.cur=target;nbRender();
  const back=stat(pg(dir>0?'R':'L')),under=pg(dir>0?'L':'R');
  keep.classList.add('keep');sp.appendChild(keep);
  const fl=document.createElement('div');fl.className='flip '+(dir>0?'fl-l':'fl-r');
  front.classList.add('face','front');back.classList.add('face','back');
  const fs=document.createElement('div');fs.className='fsh';front.appendChild(fs);
  const bs=document.createElement('div');bs.className='fsh';back.appendChild(bs);
  const rs=document.createElement('div');rs.className='rsh';under.appendChild(rs);
  const ks=document.createElement('div');ks.className='rsh';keep.appendChild(ks);
  fl.append(front,back);sp.appendChild(fl);
  const sgn=dir>0?1:-1,toSp=dir>0?'to left':'to right',fromSp=dir>0?'to right':'to left';
  let ang=0;
  const set=a=>{ang=Math.max(0,Math.min(180,a));const r=ang*Math.PI/180,k=Math.sin(r),c=Math.cos(r);
    fl.style.transform=`rotateY(${sgn*ang}deg)`;
    fs.style.background=`linear-gradient(${toSp}, rgba(41,35,51,${(0.12+0.38*k).toFixed(3)}) 0%, rgba(255,255,255,${(0.25*k).toFixed(3)}) ${Math.round(30+30*k)}%, rgba(41,35,51,${(0.08*k).toFixed(3)}) 100%)`;
    bs.style.background=`linear-gradient(${fromSp}, rgba(41,35,51,${(0.08*k).toFixed(3)}) 0%, rgba(255,255,255,${(0.2*k).toFixed(3)}) ${Math.round(70-30*k)}%, rgba(41,35,51,${(0.12+0.38*k).toFixed(3)}) 100%)`;
    rs.style.background=`linear-gradient(${toSp}, rgba(41,35,51,${(0.45*Math.max(0,c)).toFixed(3)}), transparent ${Math.round(20+60*k)}%)`;
    ks.style.background=`linear-gradient(${fromSp}, rgba(41,35,51,${(0.4*Math.max(0,-c)).toFixed(3)}), transparent ${Math.round(20+60*k)}%)`;
  };
  set(0);
  const end=done=>{
    const from=ang,to=done?180:0,t0=performance.now(),dur=Math.max(180,Math.abs(to-from)/180*760);
    const step=now=>{const u=Math.min(1,(now-t0)/dur),e=u<.5?2*u*u:1-((-2*u+2)**2)/2;set(from+(to-from)*e);
      if(u<1)return requestAnimationFrame(step);
      fl.remove();keep.remove();rs.remove();flipping=false;
      if(!done){NB.cur=target-dir}
      nbSave();nbRender();};
    requestAnimationFrame(step);
  };
  if(!ev){end(true);return}
  const sx=ev.clientX;let moved=false;
  const mv=v=>{const dx=(v.clientX-sx)*sgn;if(Math.abs(dx)>6)moved=true;set(Math.max(0,dx)/(nbScale*820)*180)};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);end(!moved||ang>60)};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);
}
$('nbAdd').onclick=()=>{const e={id:Date.now(),type:'text',pg:'R',x:30,y:120,w:350,fs:16,fw:400,color:'#292333',bg:'none',pad:'0',display:'block',lh:'1.8',text:''};spr().els.push(e);nbSel=e.id;nbSave();nbRender();const t=document.querySelector(`.el[data-id="${e.id}"] .tx`);if(t)t.focus()};
function nbTo3D(topic){const hit=IDX.find(x=>x.keys.some(k=>k===norm(topic)))||find(topic)[0];leaveNb();if(hit)openLab(builtinTopic(hit.k,hit.n));else search(topic)}
function nbEls(m,svg){
  const S=(v,n)=>String(v==null?'':v).slice(0,n);
  const t=o=>({type:'text',x:30,w:356,fs:15,fw:400,color:'#292333',bg:'none',pad:'0',display:'block',lh:'1.75',...o});
  const bl=(Array.isArray(m.bullets)?m.bullets:[]).slice(0,3).map(x=>'• '+S(x,70)).join('\n');
  const st=(Array.isArray(m.steps)?m.steps:[]).slice(0,5).map((x,i)=>(i+1)+'. '+S(x,60)).join('\n');
  const hd=(m.table&&Array.isArray(m.table.head)?m.table.head:['','','']).slice(0,3),rows=(m.table&&Array.isArray(m.table.rows)?m.table.rows:[]).slice(0,3);
  const cells=[...[0,1,2].map(i=>S(hd[i],18)),...rows.flatMap(r=>[0,1,2].map(i=>S(Array.isArray(r)?r[i]:'',22)))];
  const L=[t({pg:'R',y:18,text:S(m.title,34),fs:28,fw:700,color:'#7A4DB0',display:'inline-block',lh:'1.3'}),
    t({pg:'R',y:66,text:S(m.tag,40),fs:12,fw:600,color:'#7A4DB0',bg:'#F3ECFB',pad:'3px 10px',display:'inline-block',lh:'1.6'}),
    t({pg:'R',y:102,text:S(m.intro,150)}),
    t({pg:'R',y:196,text:S(m.h2,30),fs:18,fw:700,bg:'linear-gradient(transparent 58%, #F9D3E3 58%)',pad:'0 6px',display:'inline-block',lh:'1.5'}),
    t({pg:'R',y:232,text:bl}),
    t({pg:'R',y:346,text:'معلومة مهمة: '+S(m.note,120),fs:14,color:'#8E2F5C',bg:'#FDEEF4',pad:'10px 12px',lh:'1.7'}),
    t({pg:'L',y:18,text:S(m.diagramTitle||('مخطط '+(m.title||'')),30),fs:20,fw:700,color:'#7A4DB0',display:'inline-block',lh:'1.4'})];
  if(svg){L.push({type:'img',pg:'L',x:30,y:64,w:360,svg,alt:S(m.diagramTitle||m.title,40),topic:S(m.topic||m.title,40)});L.push(t({pg:'L',y:338,text:S(m.caption,70),fs:13,color:'#6B6275'}))}
  L.push(t({pg:'L',y:svg?374:70,text:S(m.stepsTitle||'الخطوات',24)+':\n'+st,fs:14,bg:'#F3ECFB',pad:'12px 14px',lh:'1.9'}));
  if(rows.length)L.push({type:'table',pg:'R',x:30,y:462,w:356,cells});
  const b=Date.now();return L.map((e,i)=>({id:b+i,...e}));
}
async function nbWrite(){
  if(nbBusy)return;const prompt=($('nbP').value||'').trim();if(!prompt){$('nbP').focus();return}store.set('maya3d:nbp',prompt);
  nbBusy=true;$('nbGo').textContent='مايا تكتب…';$('nbGo').disabled=true;nbSteps(0,true);
  if(spr().els.length){const last=NB.spreads[NB.spreads.length-1];if(last.els.length||NB.cur===NB.spreads.length-1)NB.spreads.push({els:[]});const tgt=NB.spreads.length-1;if(NB.cur!==tgt-1){NB.cur=tgt-1;nbSel=null;nbRender()}nbSave();nbFlip(1);await new Promise(r=>setTimeout(r,reduce?0:900))}
  const ask=`You write a neat page spread in a student's Arabic digital notebook (MAYA). Student request: «${prompt}». Explanation style: ${({'مبسط':'simple, for a school student','مختصر':'very short and to the point','مفصل':'detailed, university level'})[nbLvl]}.
Answer in exactly this format: first ONE line of JSON, then a new line, then ONE standalone SVG diagram and nothing after it.
JSON: {"ok":true|false,"reason":"Arabic, only if not ok","topic":"the topic in 1-3 Arabic words","title":"Arabic title, max 30 chars","tag":"subject · unit, max 35 chars","intro":"one or two sentences, max 140 chars","h2":"section heading, max 28 chars","bullets":["2-3 key points, each max 65 chars"],"note":"one important fact, max 110 chars","diagramTitle":"max 28 chars","caption":"max 65 chars","stepsTitle":"e.g. الخطوات or مسار الضوء, max 20 chars","steps":["3-5 short ordered steps, each max 55 chars"],"table":{"head":["","colA","colB"],"rows":[["row","a","b"],["row","a","b"],["row","a","b"]]}} with every cell max 20 chars. All text clear Modern Standard Arabic, scientifically accurate.
SVG: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">, transparent background, a clear labelled educational diagram of exactly the requested topic, large and centred, correct structure; 4-8 Arabic labels (font-family="IBM Plex Sans Arabic, Tahoma, sans-serif", font-size 17, fill #292333) in clear space at the left and right edges with thin leader lines ending in small dots on the parts; no title text in the SVG; only basic shapes, paths, text and gradients; no script, style, image, foreignObject or links; under 12000 characters.
If the request is unsafe or not educational, set ok false and output <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"></svg>.`;
  let msg='';
  try{
    const s=await getSample();if(!s)throw{code:'none'};
    const res=await s(ask,{modelTier:'default',onText:({text})=>{const g=$('nbGo');if(g)g.textContent='مايا تكتب… '+Math.min(99,Math.round(text.length/110))+'%'}});
    const tx=res.text||'',si=tx.search(/<svg[\s>]/i),se=tx.lastIndexOf('</svg>');
    const head=si>0?tx.slice(0,si):tx,a=head.indexOf('{'),b=head.lastIndexOf('}');if(a<0||b<a)throw{code:'parse'};
    const m=JSON.parse(head.slice(a,b+1));
    if(m.ok===false){msg=m.reason||'هذا الطلب ما يناسب الدفتر التعليمي.'}
    else{
      const svg=si>=0&&se>si?clean(tx.slice(si,se+6)):null;
      const items=nbEls(m,svg);const S=spr();
      for(let i=0;i<items.length;i++){await new Promise(r=>setTimeout(r,reduce?0:380));S.els.push(items[i]);nbRender();nbSteps(i+1,false)}
      nbSave();
    }
  }catch(e){const c=e&&e.code;msg=c==='none'?'الكتابة الذكية تشتغل بعد تسجيل الدخول.':c==='not_granted'?'ما انطت موافقة لمايا. اضغطي مرة ثانية ووافقي.':c==='rate_limited'?'وصلتي للحد المسموح هسه. جرّبي بعد شوية.':'ما كملت مايا الكتابة. جرّبي مرة ثانية أو اكتبي الطلب بطريقة ثانية.'}
  finally{nbBusy=false;nbPanel(msg);if(!msg)nbSteps(11,false)}
}

// ---------- stickers ----------
const STY={'علمي ملوّن':'clean scientific textbook illustration with flat colours and soft dark outlines','رسم يدوي':'hand-drawn notebook sketch, slightly uneven ink lines, pastel colour fills','أبيض وأسود':'black and white line drawing with only light grey shading','مبسّط':'very simple friendly minimal illustration, few shapes, thick outlines'};
const EX=['ارسمي خلية نباتية مع أسماء أجزائها','ارسمي قلب الإنسان مع توضيح الشرايين والأوردة','ارسمي الجهاز العصبي','ارسمي دائرة كهربائية بسيطة','ارسمي تركيب الذرة','ارسمي مراحل الانقسام الخلوي'];
let stStyle='علمي ملوّن',stCur=null,stBusy=false;
function stickerMode(){
  leaveNb();leaveSrc();view='st';T=T||null;$('stk').style.display='flex';$('tools').style.display='none';lbls.style.display='none';lines.style.display='none';badge('');ctl.autoRotate=false;sync();
  try{history.replaceState(null,'','#stickers')}catch(e){}
  chips();stickerPanel();renderGal();
}
function leaveSticker(){leaveNb();leaveSrc();if($('stk').style.display!=='flex')return;$('stk').style.display='none';$('tools').style.display='';lbls.style.display=lines.style.display=showNames?'':'none';if(view==='st'){view='lab';try{history.replaceState(null,'',T&&T.src==='builtin'?'#'+T.key:location.pathname+location.search)}catch(e){}}chips()}
function stickerPanel(){
  const last=store.get('maya3d:stp')||'';
  info.innerHTML=`<div class="k">ملصقات MAYA</div><h1>مولّد الملصقات</h1><p>اكتبي اللي تريدينه بالضبط، ومايا ترسمه ملصق تعليمي بأسماء أجزائه وخلفية شفافة، جاهز للدفتر.</p>
  <label style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--mute)">شنو ترسم مايا؟<textarea id="stP" rows="3" placeholder="مثلاً: ارسمي خلية نباتية مع أسماء أجزائها" style="resize:vertical;border-radius:14px;border:1.5px solid var(--line);background:var(--panel);padding:12px;font-size:16px;line-height:1.6;color:var(--ink)">${esc(last)}</textarea></label>
  <div class="parts" aria-label="النمط">${Object.keys(STY).map(k=>`<button data-st="${esc(k)}" aria-pressed="${k===stStyle}">${esc(k)}</button>`).join('')}</div>
  <button class="btn big" id="stGo">ولّدي الملصق</button><span id="stS" style="font-size:13px;color:var(--mute);min-height:20px"></span>
  <div class="row"><button class="btn ghost" id="stCp">نسخ كصورة</button><button class="btn ghost" id="stSvg">نسخ كود SVG</button></div><span id="cpm" style="font-size:13px;color:var(--ok);min-height:20px"></span>
  <h3>أمثلة</h3><div class="parts">${EX.map(x=>`<button data-ex="${esc(x)}">${esc(x)}</button>`).join('')}</div>
  <div class="warn">مايا ترسم الملصق تلقائياً، فراجعي التسميات العلمية قبل ما تعتمدينه بدفترك.</div>`;
  info.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{stStyle=b.dataset.st;info.querySelectorAll('[data-st]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
  info.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{$('stP').value=b.dataset.ex});
  $('stGo').onclick=genSticker;$('stCp').onclick=copyPng;$('stSvg').onclick=()=>stCur?copy(stCur.svg):($('cpm').textContent='ولّدي ملصق أولاً.');
}
function clean(svg){
  if(!window.DOMPurify)return null;
  const c=DOMPurify.sanitize(svg,{USE_PROFILES:{svg:true,svgFilters:true},FORBID_TAGS:['foreignObject','image','use','a','style','script'],FORBID_ATTR:['href','xlink:href']});
  if(!/^\s*<svg[\s>]/i.test(c))return null;
  return c.includes('xmlns=')?c:c.replace(/<svg/i,'<svg xmlns="http://www.w3.org/2000/svg"');
}
const urlOf=svg=>URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
function showSticker(st){
  stCur=st;const out=$('stkOut');out.innerHTML='';
  const img=new Image();img.alt=st.title||'ملصق';img.src=urlOf(st.svg);out.appendChild(img);
  if(st.title){const c=document.createElement('div');c.className='cap';c.textContent=st.title;out.appendChild(c)}
  if(st.note&&$('stS'))$('stS').textContent=st.note;
  renderGal();
}
function renderGal(){
  const g=store.get('maya3d:stickers')||[],el=$('gal');el.innerHTML='';
  if(!g.length){el.innerHTML='<span class="none">ملصقاتك المولّدة تنحفظ هنا.</span>';return}
  g.forEach(st=>{const b=document.createElement('button');b.setAttribute('aria-label',st.title||'ملصق');b.setAttribute('aria-pressed',String(!!stCur&&stCur.id===st.id));const im=new Image();im.alt='';im.src=urlOf(st.svg);b.appendChild(im);b.onclick=()=>showSticker(st);el.appendChild(b)});
}
async function genSticker(){
  if(stBusy)return;const p=($('stP').value||'').trim();if(!p){$('stS').textContent='اكتبي شنو تريدين ترسم مايا.';return}
  store.set('maya3d:stp',p);stBusy=true;$('stGo').disabled=true;$('stS').textContent='';
  $('stkOut').innerHTML='<div class="pulse" style="height:220px;border-radius:18px;display:grid;place-items:center;font-weight:600"><span>مايا ترسم… <b id="aiN">0%</b></span></div>';
  const prompt=`You draw educational stickers for a student's digital notebook (MAYA, Arabic interface). Student request: «${p}». Style: ${STY[stStyle]}.
Answer in exactly this format: first a one-line JSON object {"ok":true|false,"reason":"Arabic, only if not ok","title":"short Arabic title","note":"optional short Arabic caution if the drawing simplifies the science"}, then a new line, then ONE standalone SVG and nothing after it.
SVG rules: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">; transparent background (no full-size background rect); draw exactly what the student asked for, large and centred, recognisable and scientifically correct in structure and proportions; add 4-10 Arabic labels with thin leader lines ending in small dots placed exactly on the parts; label text font-family="IBM Plex Sans Arabic, Noto Naskh Arabic, Tahoma, sans-serif" font-size 16-19 fill #292333, placed in clear space near the left and right edges (text-anchor end on the left side, start on the right side), never overlapping the drawing or each other; a short title near the bottom in #7A4DB0. Use only g, path, circle, ellipse, rect, line, polyline, polygon, text, tspan, defs, linearGradient, radialGradient, stop. No script, style, foreignObject, image, use, links or external references. Keep it under 15000 characters. If the request is unsafe or not educational, set ok false and output <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"></svg>.`;
  try{
    const s=await getSample();if(!s)throw{code:'none'};
    const res=await s(prompt,{modelTier:'complex',onText:({text})=>{const n=$('aiN');if(n)n.textContent=Math.min(99,Math.round(text.length/120))+'%'}});
    const tx=res.text||'',si=tx.search(/<svg[\s>]/i),se=tx.lastIndexOf('</svg>');
    let meta={};const head=si>0?tx.slice(0,si):'';const a=head.indexOf('{'),b=head.lastIndexOf('}');if(a>=0&&b>a){try{meta=JSON.parse(head.slice(a,b+1))}catch(e){}}
    if(meta.ok===false){$('stkOut').innerHTML='';const d=document.createElement('div');d.className='empty';d.textContent=meta.reason||'هذا الطلب ما يناسب ملصق تعليمي.';$('stkOut').appendChild(d);return}
    if(si<0||se<si)throw{code:'parse'};
    const svg=clean(tx.slice(si,se+6));if(!svg)throw{code:'parse'};
    const st={id:Date.now(),title:String(meta.title||p).slice(0,60),note:String(meta.note||'').slice(0,200),svg,prompt:p};
    const g=(store.get('maya3d:stickers')||[]).filter(x=>x.svg.length<40000);g.unshift(st);store.set('maya3d:stickers',g.slice(0,12));
    showSticker(st);
  }catch(e){
    const msg=e&&e.code==='none'?'التوليد يشتغل بعد تسجيل الدخول.':e&&e.code==='not_granted'?'ما انطت موافقة لمايا حتى ترسم. اضغطي مرة ثانية ووافقي.':e&&e.code==='rate_limited'?'وصلتي للحد المسموح هسه. جرّبي بعد شوية.':'ما طلع الرسم كامل. جرّبي مرة ثانية أو اكتبي الطلب بطريقة ثانية.';
    $('stkOut').innerHTML='';const d=document.createElement('div');d.className='empty';d.textContent=msg;$('stkOut').appendChild(d);
  }finally{stBusy=false;const g=$('stGo');if(g)g.disabled=false}
}
async function copyPng(){
  if(!stCur){$('cpm').textContent='ولّدي ملصق أولاً.';return}
  try{const img=new Image();img.src=urlOf(stCur.svg);await img.decode();const c=document.createElement('canvas');c.width=1280;c.height=960;c.getContext('2d').drawImage(img,0,0,1280,960);
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);$('cpm').textContent='انتسخ كصورة شفافة. الصقيه بدفترك.'}
  catch(e){$('cpm').textContent='ما گدرت أنسخ الصورة هنا؛ جرّبي «نسخ كود SVG».'}
}

// ---------- search box ----------
const q=$('q'),sug=$('sug');
const IDX=[];ORDER.forEach(k=>{const m=M[k];IDX.push({k,label:m.t,sub:'مجسم حقيقي',keys:[m.t,...m.w].map(norm)});m.s.forEach(s=>IDX.push({k,n:s.n,label:s.n,sub:m.t,keys:[s.n,...(s.w||[])].map(norm)}))});
function find(text){const t=norm(text);if(!t)return[];return IDX.map(e=>{let sc=0;for(const kk of e.keys){if(kk===t)sc=Math.max(sc,3);else if(kk.startsWith(t)||t.startsWith(kk))sc=Math.max(sc,2);else if(kk.includes(t)||t.includes(kk))sc=Math.max(sc,1)}return{e,sc}}).filter(x=>x.sc).sort((a,b)=>b.sc-a.sc||(a.e.n?1:0)-(b.e.n?1:0)).slice(0,6).map(x=>x.e)}
let hits=[],hi=-1;
function showSug(){const v=q.value.trim();hits=find(v);hi=-1;if(!v){sug.classList.remove('on');return}
  sug.innerHTML=hits.map((h,i)=>`<button type="button" role="option" data-i="${i}">${esc(h.label)}<span>${esc(h.sub)}</span></button>`).join('')+`<button type="button" role="option" data-ai="1">حلّلي «${esc(v)}» بمايا<span>أي موضوع</span></button>`;
  sug.classList.add('on');sug.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.ai)return search(v);const h=hits[+b.dataset.i];sug.classList.remove('on');q.value='';remember(h.label);analysisView(builtinTopic(h.k,h.n))})}
q.addEventListener('input',showSug);
q.addEventListener('keydown',e=>{const bs=[...sug.querySelectorAll('button')];if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!bs.length)return;hi=(hi+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length;bs.forEach((b,i)=>b.classList.toggle('hi',i===hi))}else if(e.key==='Escape')sug.classList.remove('on')});
$('sf').addEventListener('submit',e=>{e.preventDefault();const bs=[...sug.querySelectorAll('button')];if(hi>=0&&bs[hi]){bs[hi].click();return}search(q.value)});
document.addEventListener('click',e=>{if(!e.target.closest('.srch'))sug.classList.remove('on')});

bAuto.onclick=()=>{ctl.autoRotate=!ctl.autoRotate;sync()};
bNames.onclick=()=>{showNames=!showNames;lbls.style.display=lines.style.display=showNames?'':'none';sync()};
$('bReset').onclick=()=>{if(T){frame(T.cam,T.src==='builtin'?5.6:4.4);cut.value=0;setCut()}};

// ---------- labels layout ----------
const v3=new THREE.Vector3(),toCam=new THREE.Vector3();
function layout(W,H){
  if(!spots.length||!showNames||view!=='lab')return;
  const narrow=W<620,lw=narrow?118:160,pad=12,top=56,bot=H-96,gap=narrow?42:46;
  const pts=spots.map((s,i)=>{v3.copy(s.pos.p).project(cam);const x=(v3.x+1)/2*W,y=(1-v3.y)/2*H;toCam.copy(cam.position).sub(s.pos.p).normalize();const vis=s.free?true:s.inner?(clip.constant<5):s.pos.n.dot(toCam)>-0.05;return{i,x,y,vis}});
  const L=pts.filter(p=>p.x<W/2).sort((a,b)=>a.y-b.y),R=pts.filter(p=>p.x>=W/2).sort((a,b)=>a.y-b.y);
  for(const side of [L,R]){
    const ys=side.map(p=>Math.min(bot,Math.max(top,p.y)));
    for(let j=1;j<ys.length;j++)ys[j]=Math.max(ys[j],ys[j-1]+gap);
    for(let j=ys.length-1;j>=0;j--){if(ys[j]>bot)ys[j]=bot;if(j<ys.length-1&&ys[j]>ys[j+1]-gap)ys[j]=ys[j+1]-gap}
    side.forEach((p,j)=>p.ly=Math.max(top-20,ys[j]));
  }
  const btns=lbls.querySelectorAll('.lbl'),dots=lbls.querySelectorAll('.dot'),ls=lines.querySelectorAll('line');
  for(const p of [...L.map(o=>({...o,side:'L'})),...R.map(o=>({...o,side:'R'}))]){
    const b=btns[p.i],d=dots[p.i],l=ls[p.i];if(!b)continue;
    const bw=Math.min(b.offsetWidth||lw,lw),bx=p.side==='L'?pad:W-pad-bw,ex=p.side==='L'?pad+bw:W-pad-bw;
    b.style.transform=`translate(${bx}px,${p.ly-19}px)`;d.style.transform=`translate(${p.x}px,${p.y}px)`;
    const on=p.i===sel;b.classList.toggle('dim',!p.vis&&!on);d.classList.toggle('dim',!p.vis);d.classList.toggle('on',on);
    l.setAttribute('x1',ex);l.setAttribute('y1',p.ly);l.setAttribute('x2',p.x);l.setAttribute('y2',p.y);
    l.setAttribute('stroke-width',on?2.6:1.3);l.setAttribute('stroke-opacity',on?1:(p.vis?.7:.25));l.setAttribute('stroke',on?'#F4B8D0':spots[p.i].c);
  }
}
let W=0,H=0;
const ro=new ResizeObserver(()=>{W=stage.clientWidth;H=stage.clientHeight;renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();lines.setAttribute('viewBox',`0 0 ${W} ${H}`)});ro.observe(stage);
renderer.setAnimationLoop(()=>{
  if(tween){tween.t=Math.min(1,tween.t+(reduce?1:0.05));const k=tween.t<.5?2*tween.t*tween.t:1-((-2*tween.t+2)**2)/2;cam.position.lerpVectors(tween.from,tween.to,k);if(tween.t>=1)tween=null}
  ctl.update();renderer.render(scene,cam);layout(W,H);
});
const fromHash=()=>{const h=location.hash.slice(1);if(h==='sources')srcMode();else if(h==='notebook')nbMode();else if(h==='stickers')stickerMode();else if(M[h])openLab(builtinTopic(h));else if(h==='lab'||!h)home();};
addEventListener('hashchange',fromHash);
if(location.hash.slice(1)==='sources'){home();srcMode()}else if(location.hash.slice(1)==='notebook'){home();nbMode()}else if(location.hash.slice(1)==='stickers'){home();stickerMode()}else if(M[location.hash.slice(1)])fromHash();else home();
}
