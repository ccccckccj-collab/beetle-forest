// 野外森林、飼育箱、擂台、標本台
const SITES = {
  tw: { zh: '臺灣低海拔闊葉林', sub: '海拔 300–800 公尺，光蠟樹、青剛櫟與構樹', sp: ['tdic', 'dtis', 'lfor', 'trot'], w: [6, 5, 3, 5], leaf: ['#3c6b22', '#5c8a2c', '#2c5420'], bark: ['#8a8574', '#6f6a58'], fern: 1, treefern: .7, fog: [.36, .44, .34], fogD: .045, litter: '#6a4a26' },
  jp: { zh: '日本里山雜木林', sub: '麻櫟與枹櫟的薪炭林，樹液是昆蟲餐廳', sp: ['tdic', 'pinc', 'drec', 'dhop', 'drub'], w: [4, 5, 5, 1.2, 4], leaf: ['#5d8a2a', '#7fa53a', '#46701f'], bark: ['#6b5f50', '#4d4337'], fern: .4, treefern: 0, fog: [.5, .56, .4], fogD: .032, litter: '#8a5f30' },
  sea: { zh: '東南亞熱帶山林', sub: '蘇門答臘到中南半島的龍腦香林與雲霧帶', sp: ['hpar', 'catl', 'pgir', 'dgra', 'apfe', 'offe'], w: [4, 4, 3, 2.5, 4, 3], leaf: ['#1f5a24', '#357a2c', '#184a22'], bark: ['#5f5648', '#463d32'], fern: 1.3, treefern: 1, fog: [.34, .43, .4], fogD: .06, litter: '#54391f' },
  ng: { zh: '新幾內亞山地雨林', sub: '苔蘚覆滿樹幹的濕冷林帶', sp: ['bbec', 'cimp', 'ladp'], w: [1, 2, 2.5], leaf: ['#2a5c2c', '#3f7a35', '#1c4524'], bark: ['#4f5a38', '#3c452b'], fern: 1.5, treefern: 1.2, fog: [.42, .5, .47], fogD: .075, litter: '#4c3a22' },
  us: { zh: '美國東部落葉林', sub: '橡樹、梣樹與腐朽的樹洞', sp: ['dtit'], w: [1], leaf: ['#6b8a2c', '#8aa03a', '#4f7524'], bark: ['#77695a', '#5a4e42'], fern: .5, treefern: 0, fog: [.55, .56, .42], fogD: .03, litter: '#96632e' },
  neo: { zh: '中美洲低地雨林', sub: '海拔 0–1000 公尺，巨木與棕櫚交錯', sp: ['mele', 'dhs', 'dmay', 'gter'], w: [4, 3, 3, 4], leaf: ['#256a22', '#3e8a2a', '#1b5020'], bark: ['#75695a', '#5b5144'], fern: 1.2, treefern: .8, fog: [.4, .47, .33], fogD: .05, litter: '#5a3d20' },
  gua: { zh: '小安地列斯火山雨林', sub: '瓜德羅普與多米尼克，長戟大兜蟲原名亞種的家', sp: ['dhh'], w: [1], leaf: ['#1f6428', '#36832f', '#174c25'], bark: ['#665d4a', '#4a4436'], fern: 1.5, treefern: 1.2, fog: [.42, .52, .46], fogD: .062, litter: '#4e3a22' },
  twm: { zh: '臺灣中海拔霧林', sub: '海拔 1000–2000 公尺，柳杉、櫟樹與午後雲霧', sp: ['nmax', 'dsch', 'lfor', 'lmac', 'cfor', 'trot'], w: [4, 1.2, 3, 4, 1.2, 4], leaf: ['#355f2a', '#527f38', '#264a22'], bark: ['#86725c', '#5d4a3a'], fern: 1.2, treefern: .5, fog: [.5, .56, .53], fogD: .078, litter: '#6b4a28' },
  jav: { zh: '爪哇山地雨林', sub: '火山腰的濕涼林帶，朽木長滿菇蕈', sp: ['aros', 'cchi', 'hbuq', 'xgid', 'dbuc'], w: [4, 4, 4, 5, 3], leaf: ['#25602a', '#3c8034', '#1a4a22'], bark: ['#5c5440', '#433b2c'], fern: 1.4, treefern: 1.3, fog: [.4, .5, .44], fogD: .07, litter: '#4d3820' },
  pel: { zh: '蘇拉威西東方小島', sub: '貝倫島低地雨林，離本島不遠卻自成一格', sp: ['pfab'], w: [1], leaf: ['#2c7028', '#4a9234', '#205820'], bark: ['#746a55', '#554c3c'], fern: 1, treefern: .5, fog: [.42, .5, .38], fogD: .05, litter: '#5e4224' },
  pal: { zh: '菲律賓巴拉望雨林', sub: '石灰岩丘陵與低地龍腦香林', sp: ['dtip', 'oint', 'cala'], w: [4, 3, 3], leaf: ['#1f6a2a', '#37892f', '#185022'], bark: ['#7a7264', '#575045'], fern: 1.1, treefern: .5, fog: [.41, .5, .4], fogD: .052, litter: '#573e22' },
  ghat: { zh: '南印度西高止山林', sub: '尼爾吉里山區的常綠林', sp: ['obur'], w: [1], leaf: ['#33662a', '#528636', '#254c20'], bark: ['#75654f', '#544737'], fern: .9, treefern: .6, fog: [.46, .52, .42], fogD: .055, litter: '#71502a' },
  afr: { zh: '西非喀麥隆雨林', sub: '火山腳下的巨木與棕櫚', sp: ['acen', 'mreg', 'mtar', 'hmel', 'ggol', 'mpol'], w: [4, 3, 1.5, 4, 2, 3], leaf: ['#2a6420', '#42862c', '#1e4d1a'], bark: ['#80705c', '#5b4d3f'], fern: 1, treefern: .4, fog: [.42, .47, .33], fogD: .05, litter: '#6a4520' },
  and: { zh: '安地斯東坡雲霧林', sub: '哥倫比亞到厄瓜多，樹上掛滿苔蘚', sp: ['dnep', 'dhl', 'epan', 'sfei', 'loha', 'gaeg', 'gpor'], w: [4, 3, 4, 3, 4, 3, 1], leaf: ['#2b5f33', '#437c3d', '#1e4829'], bark: ['#535a40', '#3d432f'], fern: 1.5, treefern: 1.5, fog: [.48, .56, .53], fogD: .082, litter: '#493822' },
  bol: { zh: '玻利維亞永加斯山林', sub: '安地斯山與亞馬遜之間的陡坡霧林', sp: ['dsat', 'dhm', 'sfei', 'gcla'], w: [4, 3, 2, 3], leaf: ['#315d30', '#4b7a3a', '#234624'], bark: ['#5d5a44', '#444232'], fern: 1.3, treefern: 1.2, fog: [.44, .51, .49], fogD: .072, litter: '#4e3b23' },
  ama: { zh: '亞馬遜低地雨林', sub: '悶熱、陰暗，倒木比人還粗', sp: ['mact', 'mmar', 'epan', 'dhe', 'gcla'], w: [4, 3.5, 3, 3, 2], leaf: ['#1d5f22', '#33802a', '#164a1c'], bark: ['#6c6252', '#4c443a'], fern: 1.2, treefern: .9, fog: [.36, .45, .32], fogD: .058, litter: '#553a1e' },
  atl: { zh: '巴西大西洋森林', sub: '沿著東海岸延伸的濕潤林', sp: ['manu', 'dhp', 'mtyp'], w: [4, 3, 3], leaf: ['#2f6d2a', '#4b8f36', '#235320'], bark: ['#7d7463', '#5b5347'], fern: 1.2, treefern: 1.1, fog: [.44, .51, .4], fogD: .054, litter: '#64472a' },
  az: { zh: '亞利桑那高地橡樹林', sub: '海拔 1500 公尺以上，夏季雷雨後最熱鬧', sp: ['dgrn'], w: [1], leaf: ['#76863e', '#919a52', '#5b6a30'], bark: ['#83786a', '#5f564b'], fern: .2, treefern: 0, fog: [.6, .56, .43], fogD: .022, litter: '#a0743c' },
  sum: { zh: '蘇門答臘巴里杉山區', sub: '火山山脈的雲霧林，大型鍬形蟲的寶庫', sp: ['hman', 'hrhi', 'olac', 'dtiy', 'cela', 'ccja', 'ocas', 'dalc', 'tsim'], w: [3, 3.5, 4, 4, 3.5, 3, 3.5, 3.5, 2.5], leaf: ['#225a28', '#397a30', '#1a4622'], bark: ['#615948', '#453d30'], fern: 1.4, treefern: 1.2, fog: [.4, .49, .45], fogD: .07, litter: '#503a20' },
  bor: { zh: '婆羅洲山地森林', sub: '沙巴的山腰林帶，潮濕而涼爽', sp: ['cmoe', 'oimp', 'ofem', 'dtno', 'ocas', 'tvir', 'ocyp'], w: [4, 4, 3, 2.5, 2, 3, 3], leaf: ['#1e5f28', '#358030', '#174a21'], bark: ['#665d4c', '#494034'], fern: 1.4, treefern: 1.1, fog: [.4, .5, .44], fogD: .066, litter: '#523b22' },
  tha: { zh: '泰北竹林', sub: '清邁山區，五角大兜在竹子上吸汁', sp: ['egra', 'esia', 'dcur', 'dant', 'ccbe', 'rcre'], w: [5, 4, 2, 1.5, 2, 4], leaf: ['#4a7a28', '#6e9a38', '#3a6220'], bark: ['#76813e', '#5b6431'], fern: .5, treefern: .1, fog: [.5, .54, .38], fogD: .036, litter: '#8c6a36' },
  him: { zh: '東喜馬拉雅山麓', sub: '緬甸北部到尼泊爾的濕潤闊葉林', sp: ['ehar', 'dant', 'dcur', 'rwes', 'dnpl', 'mbab', 'hfor', 'hbow'], w: [4, 3, 3, 1.2, 4, 3, 3, 2], leaf: ['#38662e', '#56853c', '#2a4f26'], bark: ['#6f6654', '#4f4639'], fern: 1.1, treefern: .5, fog: [.5, .56, .53], fogD: .064, litter: '#694c2a' },
  luz: { zh: '菲律賓呂宋山林', sub: '比科爾火山區的低地到山腰', sp: ['oalc', 'dtim'], w: [4, 4], leaf: ['#25692a', '#3f8a32', '#1c5022'], bark: ['#736a59', '#524a3e'], fern: 1.2, treefern: .8, fog: [.42, .51, .41], fogD: .056, litter: '#5b4124' },
  neg: { zh: '菲律賓內格羅斯火山林', sub: '坎拉翁火山的森林', sp: ['oint'], w: [1], leaf: ['#20602a', '#388032', '#184a20'], bark: ['#675f4e', '#4a4236'], fern: 1.2, treefern: .9, fog: [.4, .5, .42], fogD: .06, litter: '#543c20' },
  cho: { zh: '厄瓜多太平洋岸雨林', sub: '埃斯梅拉達斯一帶，全球最潮濕的森林之一', sp: ['mjan', 'dho'], w: [4, 3], leaf: ['#1f6526', '#36852e', '#174e1f'], bark: ['#696050', '#4a4236'], fern: 1.5, treefern: 1.2, fog: [.4, .49, .4], fogD: .068, litter: '#4f3820' },
  caa: { zh: '巴西東北卡廷加旱林', sub: '荊棘與灌木，半年不下雨', sp: ['mgya'], w: [1], leaf: ['#7f8a45', '#9a9c56', '#646d34'], bark: ['#968a7c', '#70665b'], fern: .1, treefern: 0, fog: [.64, .58, .43], fogD: .02, litter: '#ad8048' },
  yun: { zh: '華南山地闊葉林', sub: '福建到雲南的殼斗科老林，朽木充足', sp: ['pcon', 'dcur', 'lher', 'dhch', 'cjan'], w: [4, 2.5, 3, 3, 1], leaf: ['#2f6a2c', '#4c8638', '#235022'], bark: ['#7a6d5a', '#564b3e'], fern: 1, treefern: .5, fog: [.46, .53, .43], fogD: .054, litter: '#6d4c2a' },
  mal: { zh: '馬來半島高原雲霧林', sub: '雲頂與金馬崙，海拔 750 公尺以上', sp: ['rdid', 'dant', 'cckm', 'offe', 'dtno', 'tsim'], w: [4, 1.5, 3, 3, 3, 3], leaf: ['#275f30', '#3f7c38', '#1c4826'], bark: ['#5d5a42', '#434030'], fern: 1.5, treefern: 1.5, fog: [.48, .56, .52], fogD: .08, litter: '#4e3a22' },
  con: { zh: '剛果盆地雨林', sub: '非洲最大的熱帶雨林，倒木上長滿雲芝', sp: ['mtar', 'acen', 'hmel', 'ggol', 'mpol'], w: [4, 3, 3, 2.5, 3], leaf: ['#1f5c20', '#357828', '#174819'], bark: ['#75664f', '#53473a'], fern: 1.1, treefern: .6, fog: [.38, .45, .32], fogD: .056, litter: '#5f4020' },
  sul: { zh: '蘇拉威西低地森林', sub: '成蟲在嫩芽上吸汁，四到六月最多', sp: ['cmet', 'dtty', 'xpub'], w: [4, 4, 2], leaf: ['#2a7230', '#489438', '#1f5924'], bark: ['#716752', '#51493a'], fern: 1.1, treefern: .7, fog: [.42, .51, .39], fogD: .05, litter: '#5a4022' },
  chl: { zh: '智利南部溫帶雨林', sub: '南青岡老林，全年濕冷，樹幹爬滿苔蘚', sp: ['cgra'], w: [1], leaf: ['#3f6a34', '#5c8640', '#2c4f28'], bark: ['#7b7a6c', '#565648'], fern: 1.3, treefern: .1, fog: [.52, .58, .57], fogD: .07, litter: '#6d5230' },
  mex: { zh: '墨西哥馬德雷山區', sub: '海拔約 1000 公尺的山地林', sp: ['dhyl'], w: [1], leaf: ['#4f7a32', '#6f9640', '#3a5e26'], bark: ['#7c6c58', '#594b3c'], fern: .7, treefern: .3, fog: [.52, .55, .46], fogD: .045, litter: '#7a552c' },
  tux: { zh: '墨西哥洛斯圖斯特拉斯', sub: '靠海的火山群，海拔 500–1500 公尺的雨林', sp: ['dmor'], w: [1], leaf: ['#23652a', '#3c8434', '#194b20'], bark: ['#6b6251', '#4b4337'], fern: 1.3, treefern: 1, fog: [.44, .53, .46], fogD: .064, litter: '#553d22' },
  luc: { zh: '聖露西亞海島雨林', sub: '小安地列斯群島，海拔 200 公尺以下的林子', sp: ['dhr'], w: [1], leaf: ['#2a7030', '#469038', '#1f5626'], bark: ['#746a58', '#534a3e'], fern: 1.2, treefern: .7, fog: [.46, .55, .48], fogD: .05, litter: '#5c4326' },
  eur: { zh: '歐洲櫟樹林', sub: '老橡樹、倒木與初夏黃昏，雄蟲成群飛舞', sp: ['lcer'], w: [1], leaf: ['#5a8030', '#7a9c3e', '#446a24'], bark: ['#7d7264', '#5a5046'], fern: .7, treefern: 0, fog: [.56, .58, .46], fogD: .034, litter: '#8a5f30' },
  tur: { zh: '土耳其南部山林', sub: '托羅斯山到敘利亞邊境，乾爽的櫟樹與松林', sp: ['lakb', 'ljud'], w: [4, 3.5], leaf: ['#6f8238', '#8c9a4a', '#556a2c'], bark: ['#8a7a66', '#64564a'], fern: .2, treefern: 0, fog: [.6, .58, .46], fogD: .026, litter: '#9a6d38' },
  ven: { zh: '委內瑞拉西北山林', sub: '安地斯山尾端的雲霧林', sp: ['dnro', 'dhl', 'gpor'], w: [4, 2, 2], leaf: ['#2a5f30', '#447e3a', '#1d4926'], bark: ['#565a42', '#3f422f'], fern: 1.4, treefern: 1.3, fog: [.47, .55, .51], fogD: .076, litter: '#4b3922' },
  oki: { zh: '沖繩山原森林', sub: '長尾栲老林，大樹洞裡住著珍稀甲蟲', sp: ['cjam', 'noki'], w: [1, 1.5], leaf: ['#2f6a2a', '#4d8a35', '#225020'], bark: ['#7d7566', '#5a5246'], fern: 1.2, treefern: 1.4, fog: [.46, .55, .45], fogD: .054, litter: '#6a4a28' },
  aus: { zh: '澳洲昆士蘭雨林', sub: '東北海岸的濕熱帶雨林，倒木上長滿白腐菌', sp: ['pmul', 'rneb'], w: [4, 4], leaf: ['#2c6a2a', '#4a8c36', '#205020'], bark: ['#7a7062', '#565046'], fern: 1.3, treefern: 1.4, fog: [.45, .53, .42], fogD: .056, litter: '#644527' },
  sol: { zh: '索羅門群島雨林', sub: '火山島上的低地林，椰子與榕樹交錯', sp: ['phas'], w: [1], leaf: ['#23702c', '#409636', '#1a5422'], bark: ['#75695a', '#50483c'], fern: 1.2, treefern: .9, fog: [.43, .53, .42], fogD: .054, litter: '#5a4024' },
  hal: { zh: '哈馬黑拉島雨林', sub: '摩鹿加北部的丁香之島', sp: ['pwal', 'apla'], w: [1, 2], leaf: ['#276c2a', '#439034', '#1d5020'], bark: ['#7a6c58', '#544a3c'], fern: 1.1, treefern: .7, fog: [.43, .52, .4], fogD: .052, litter: '#5e4226' },
  mad: { zh: '馬達加斯加東岸雨林', sub: '旅人蕉與朽倒的棕櫚，幼蟲就在裡面長大', sp: ['ogig'], w: [1], leaf: ['#33722c', '#549a3a', '#265522'], bark: ['#837460', '#5c5042'], fern: 1.1, treefern: 1, fog: [.47, .53, .42], fogD: .05, litter: '#744c28' },
  uga: { zh: '烏干達山地森林', sub: '東非大裂谷旁的雲霧林，花果與樹液都多', sp: ['mugd', 'mpol', 'ggol'], w: [4, 2.5, 2.5], leaf: ['#33682a', '#528c38', '#264e20'], bark: ['#7b6b58', '#564a3d'], fern: 1.1, treefern: .7, fog: [.47, .53, .44], fogD: .058, litter: '#6b4825' },
  sav: { zh: '南部非洲疏林草原', sub: '相思樹與草地，花金龜在樹冠間來回飛', sp: ['ddby'], w: [1], leaf: ['#7a8a3c', '#99a24e', '#5e6e2c'], bark: ['#8d7c68', '#675848'], fern: .1, treefern: 0, fog: [.63, .58, .44], fogD: .022, litter: '#a87a40' },
  min: { zh: '菲律賓民答那峨山林', sub: '阿波火山山腰，菲律賓最南的大島', sp: ['dtmi', 'xpub', 'plum'], w: [3, 4, 3], leaf: ['#226729', '#3b8731', '#194d20'], bark: ['#71675a', '#50483c'], fern: 1.3, treefern: 1, fog: [.42, .52, .43], fogD: .06, litter: '#583f22' },
  vie: { zh: '越南大叻高原', sub: '中南部高地的松林與闊葉林交界', sp: ['dcba'], w: [1], leaf: ['#456f30', '#63903e', '#335526'], bark: ['#7c6a54', '#584a3a'], fern: .8, treefern: .4, fog: [.5, .56, .48], fogD: .05, litter: '#7a5530' },
  tri: { zh: '千里達北嶺雨林', sub: '離委內瑞拉不遠的熱帶大島', sp: ['dht'], w: [1], leaf: ['#25692a', '#408a34', '#1b5022'], bark: ['#71675a', '#4e463b'], fern: 1.3, treefern: 1, fog: [.44, .53, .44], fogD: .056, litter: '#573d22' },
  gay: { zh: '委內瑞拉玻利瓦高地', sub: '海拔 1400–1800 公尺，平頂山腳下的雲霧林', sp: ['dhb'], w: [1], leaf: ['#2d6030', '#477f3b', '#204a27'], bark: ['#5a5c46', '#424434'], fern: 1.4, treefern: 1.4, fog: [.5, .57, .54], fogD: .078, litter: '#4c3a23' },
  cri: { zh: '哥斯大黎加雲霧林', sub: '中海拔山林，晚上燈光會引來金色甲蟲', sp: ['cres'], w: [1], leaf: ['#2a6a30', '#478a3c', '#1f5026'], bark: ['#5e6048', '#444534'], fern: 1.5, treefern: 1.5, fog: [.5, .58, .54], fogD: .08, litter: '#503c22' },
  ivc: { zh: '西非幾內亞森林', sub: '象牙海岸到迦納，大型花金龜在樹冠吸食樹液', sp: ['gcac', 'greg'], w: [4, 3.5], leaf: ['#356c24', '#528e30', '#27531c'], bark: ['#86735c', '#5f503f'], fern: .8, treefern: .3, fog: [.47, .5, .36], fogD: .044, litter: '#754d26' },
  wng: { zh: '西新幾內亞鳥頭半島', sub: '阿爾法克山，苔蘚與藤蔓纏滿樹幹', sp: ['cmon'], w: [1], leaf: ['#2a602f', '#427f39', '#1d4826'], bark: ['#535c3c', '#3d442c'], fern: 1.5, treefern: 1.3, fog: [.44, .53, .48], fogD: .074, litter: '#4b3921' },
  amm: { zh: '奄美大島森林', sub: '亞熱帶的長尾栲林，夜裡潮濕悶熱', sp: ['dmet', 'pdis'], w: [3.5, 4], leaf: ['#2c662a', '#478638', '#1f4e22'], bark: ['#7a7162', '#574e42'], fern: 1.2, treefern: 1.3, fog: [.45, .54, .46], fogD: .054, litter: '#6a4a28' },
  sin: { zh: '墨西哥西岸乾燥林', sub: '錫那羅亞一帶，雨季一過樹葉就落光', sp: ['mocc'], w: [1], leaf: ['#6f8238', '#8f9a4a', '#55692c'], bark: ['#8c7c68', '#67594a'], fern: .2, treefern: 0, fog: [.6, .57, .44], fogD: .026, litter: '#a0743c' },
  eng: { zh: '恩加諾島雨林', sub: '蘇門答臘西南外海約 100 公里的孤島', sp: ['ceng'], w: [1], leaf: ['#22692a', '#3d8a34', '#195022'], bark: ['#6f6553', '#4e463a'], fern: 1.2, treefern: .8, fog: [.42, .52, .43], fogD: .054, litter: '#573e22' },
  tsu: { zh: '對馬島照葉林', sub: '日本與朝鮮半島之間，龍良山的常綠老林', sp: ['dtca'], w: [1], leaf: ['#35682a', '#548a36', '#264f20'], bark: ['#776b5a', '#574c40'], fern: .9, treefern: 0, fog: [.48, .55, .46], fogD: .042, litter: '#7a5a30' },
  cam: { zh: '柬埔寨博哥山', sub: '西南部靠海的高原，雲霧終年不散', sp: ['hsan'], w: [1], leaf: ['#2a652a', '#458636', '#1f4e20'], bark: ['#73654f', '#524639'], fern: 1.2, treefern: .7, fog: [.5, .57, .5], fogD: .058, litter: '#68482a' },
  tan: { zh: '坦尚尼亞疏林', sub: '塔蘭吉雷一帶，雨季時花金龜聚在樹上吸汁', sp: ['gori'], w: [1], leaf: ['#6d8436', '#8c9e48', '#52692a'], bark: ['#8a7a66', '#645646'], fern: .15, treefern: 0, fog: [.62, .58, .45], fogD: .024, litter: '#a07640' }
};
// 採集頁的分區
const AREA = { all: '全部', e: '東亞', s: '東南亞', i: '南亞', a: '美洲', f: '非洲', o: '歐洲・大洋洲' }, AREAOF = k => ['tw', 'twm', 'jp', 'yun', 'oki', 'amm', 'tsu'].includes(k) ? 'e' : ['sea', 'jav', 'pel', 'pal', 'sum', 'bor', 'tha', 'luz', 'neg', 'mal', 'sul', 'hal', 'min', 'vie', 'eng', 'cam'].includes(k) ? 's' : ['ghat', 'him'].includes(k) ? 'i' : ['us', 'neo', 'gua', 'and', 'bol', 'ama', 'atl', 'az', 'cho', 'caa', 'chl', 'mex', 'tux', 'luc', 'ven', 'tri', 'gay', 'cri', 'sin'].includes(k) ? 'a' : ['afr', 'con', 'mad', 'uga', 'sav', 'ivc', 'tan'].includes(k) ? 'f' : 'o';
// 野生個體的售價倍率，依採集地：美洲 > 澳洲 > 非洲 > 大洋洲 > 南亞 > 東南亞 > 東亞（歐洲不在名單上，暫比照南亞）
const WILD = { a: ['美洲', 3], au: ['澳洲', 2.75], f: ['非洲', 2.5], oc: ['大洋洲', 2.25], i: ['南亞', 2], eu: ['歐洲', 2], s: ['東南亞', 1.75], e: ['東亞', 1.5] };
const wildR = k => { const a = AREAOF(k); return WILD[a != 'o' ? a : k == 'aus' ? 'au' : ['eur', 'tur'].includes(k) ? 'eu' : 'oc']; };
const gH = (x, z) => noise(x * .16 + 40, 1, z * .16) * 1.3 + noise(x * .6, 2, z * .6 + 9) * .22;
const leafM = [.35, 0, 1, 2];

function leafCard(g, p, dir, up, L, w, col) { // 折葉，兩片四邊形
  const d = V.len(dir) < .0001 ? [0, 0, 1] : V.norm(dir), cross = V.cross(d, up), s = V.norm(V.len(cross) < .001 ? V.cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0]) : cross), u = V.cross(s, d), P = (a, b, c) => [0, 1, 2].map(i => p[i] + d[i] * a * L + s[i] * b * w + u[i] * c * w);
  // 保持四個三角形；偏心葉肩與下垂葉尖避免紙片般的對稱菱形。
  const A = P(0, 0, 0), M1 = P(.38, -.92, -.12), M2 = P(.48, 1, -.2), C = P(.48, 0, .24), T = P(1, .06, -.4), dk = V.mul(col, .86), tip = V.mul(col, .94);
  g.tri(A, M1, C, dk, leafM); g.tri(M1, T, C, V.mul(dk, .94), leafM); g.tri(A, C, M2, col, leafM); g.tri(C, T, M2, tip, leafM);
}
function leaf2(g, p, dir, up, L, w, col, curl = .3) { // 橢圓葉形，帶主脈摺線
  const d = V.len(dir) < .0001 ? [0, 0, 1] : V.norm(dir), cross = V.cross(d, up), s = V.norm(V.len(cross) < .001 ? V.cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0]) : cross), u = V.cross(s, d), twist = Math.sin(p[0] * 2.1 + p[2] * 1.7) * .14;
  const P = (a, b) => [0, 1, 2].map(i => p[i] + d[i] * a * L + s[i] * b * w + u[i] * (Math.sin(a * Math.PI) * w * .18 - Math.abs(b) * w * .28 + b * w * twist * a - curl * L * a * a * .5));
  const A = [0, .18, .42, .7, 1], B = [0, .65, 1, .62, 0], m = A.map(a => P(a, 0)), dk = V.mul(col, .87);
  // 同樣十二個三角形，利用面色帶出主脈與葉緣，不增加細脈網格。
  for (const q of [-1, 1]) { const e = A.map((a, i) => P(a, q * B[i] * (q < 0 ? .94 : 1))), c = q > 0 ? col : dk; g.tri(m[0], e[1], m[1], V.mul(c, .92), leafM); for (let i = 1; i < 3; i++) { g.tri(m[i], e[i], e[i + 1], V.mul(c, i == 1 ? .93 : .88), leafM); g.tri(m[i], e[i + 1], m[i + 1], V.mul(c, i == 1 ? 1.04 : .97), leafM); } g.tri(m[3], e[3], m[4], V.mul(c, .9), leafM); }
}
function fern(g, x, y, z, r, R, cols, n = 8, near = false) {
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + R() * .6, L = r * (.75 + R() * .5), c = c3(cols[0], cols[1], R()); let pv = [x, y, z];
    for (let k = 1; k <= 9; k++) {
      const t = k / 9, d = L * t, h = Math.sin(t * 2.3) * L * .62, p = [x + Math.cos(a) * d, y + h, z + Math.sin(a) * d], sd = [-Math.sin(a), 0, Math.cos(a)], w = L * .3 * Math.sin(Math.min(1, t * 1.15) * Math.PI * .93 + .1), b = V.norm(V.sub(p, pv));
      if (near) {
        // 近景蕨葉：連續葉軸承接兩列前彎、下垂的羽片。
        const offset = V.mul(sd,.009*L*(1-.65*t)), stem = V.mul(c,.62);
        const a0=V.sub(pv,offset), a1=V.add(pv,offset), b0=V.sub(p,offset), b1=V.add(p,offset);
        g.tri(a0,b0,a1,stem,leafM); g.tri(a1,b0,b1,stem,leafM);
        for (const side of [-1,1]) {
          const root=V.lerp(pv,p,.46+side*.11), reach=V.add(V.mul(sd,side*.78),V.mul(b,.53));
          const tip=V.add(root,V.add(V.mul(reach,w),[0,-w*(.26+.16*t),0]));
          const m=V.add(V.lerp(root,tip,.46),[0,.081*w,0]);
          const edge=V.mul(b,.037*L*(1-.45*t));
          const dark=V.mul(c,.56+.26*t), light=V.mul(c,.78+.24*t);
          for(const q of [-1,1]){
            const e=V.add(m,V.mul(edge,q)); e[1]-=.06*w;
            g.tri(root,m,e,dark,leafM); g.tri(m,tip,e,light,leafM);
          }
        }
      } else for (const s of [-1, 1]) g.tri(V.lerp(pv, p, .1), V.lerp(pv, p, .95), [p[0] + sd[0] * w * s + b[0] * w * .35, p[1] - w * .28, p[2] + sd[2] * w * s + b[2] * w * .35], c, leafM);
      pv = p;
    }
  }
}
function trunk(g, x, z, r, h, S, R, o = {}) {
  const y0 = gH(x, z) - .3, sd = R() * 50, lx = (R() - .5) * .5, lz = (R() - .5) * .5, b0 = hex(S.bark[0]), b1 = hex(S.bark[1]), moss = hex('#3b531f'), ml = o.moss ?? .5;
  // 板根直接沿用樹幹網格；不增加物件、碰撞或任何隨機取樣。
  g.grid(o.rows || 26, 20, (u, v) => {
    const a = v * TAU, y = Math.pow(u, 1.5) * h, root = Math.pow(.5 + .5 * Math.sin(a * 5 + sd), 3), fl = 1 + Math.exp(-y * 2.2) * (.38 + 1.01 * root), grain = Math.sin(a * 11 + .28 * Math.sin(y * 1.8 + sd)), rr = r * (1 - u * .35) * fl * (1 + .13 * (noise(Math.cos(a) * 3 + sd, y * .9, Math.sin(a) * 3) - .5) + .05 * grain);
    return [x + Math.cos(a) * rr + lx * u * u * 2, y0 + y, z + Math.sin(a) * rr + lz * u * u * 2];
  }, (p, u, v) => {
    const y = p[1] - y0, a = v * TAU, n = noise(p[0] * 5, p[1] * 1.6, p[2] * 5), fissure = Math.pow(.5 + .5 * Math.sin(a * 11 + .28 * Math.sin(y * 1.8 + sd)), 6), c = V.mul(c3(b0, b1, n * .7 + fissure * .3), 1 - fissure * .24 - .14 * Math.exp(-y * 1.8));
    const patch = noise(p[0] * 2.3 + 5, p[1] * 1.3, p[2] * 2.3), wet = sstep(.5, .75, patch + ml * .35 * Math.exp(-y * .5));
    return c3(c, V.mul(moss, .8 + patch * .4), Math.min(.88, wet * ml * 1.3));
  }, [.08, 1.15, 13, .001], true);
  return { x, z, r, y0, lx, lz, h };
}
const FACT = {};
function buildForest(E, key, night, seed) {
  const S = SITES[key], R = rng(seed), g = new Geo(), lf = new Geo(), F = { key, S, night, trees: [], spots: [], solids: [] };
  const lit = c3(hex(S.litter), hex('#3a2c1c'), .45), moss = hex('#33451c'), cols = S.leaf.map(hex), RAD = 24;
  g.grid(90, 90, (u, v) => { const x = (u - .5) * 76, z = (v - .5) * 76; return [x, gH(x, z), z]; }, p => c3(c3(lit, hex('#2e2214'), noise(p[0] * 1.3, 3, p[2] * 1.3)), moss, sstep(.52, .72, noise(p[0] * .5 + 9, 4, p[2] * .5)) * .75), [.06, 1.3, 7, 0]);
  // 樹木（避開出生點）
  let tries = 0; while (F.trees.length < 48 && tries++ < 900) {
    const a = R() * TAU, d = 3 + Math.sqrt(R()) * 27, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (F.trees.some(t => Math.hypot(t.x - x, t.z - z) < 2.6)) continue;
    const big = R() < .22, t = trunk(g, x, z, big ? .42 + R() * .2 : .17 + R() * .14, 15 + R() * 4, S, R, { moss: S.fogD > .05 ? .8 : .45 }); F.trees.push(t); F.solids.push([x, z, t.r * 1.5 + .28]);
    // 樹冠與低枝
    for (let i = 0; i < 120; i++) { const h = 4.2 + R() * R() * 9, b = R() * TAU, q = .3 + R() * 3.4, p = [x + t.lx * 1.5 + Math.cos(b) * q, t.y0 + h, z + t.lz * 1.5 + Math.sin(b) * q]; leafCard(lf, p, [Math.cos(b), -.3 + R() * .5, Math.sin(b)], [0, 1, 0], .4 + R() * .45, .15 + R() * .13, c3(cols[i % 3], cols[(i + 1) % 3], R())); }
    for (let i = 0; i < 4; i++) { const b = R() * TAU, h = 2.2 + R() * 2.6, L = .9 + R(); g.tube({ path: [[x + Math.cos(b) * t.r * .5, t.y0 + h, z + Math.sin(b) * t.r * .5, .05, .05], [x + Math.cos(b) * L * .6, t.y0 + h + .3, z + Math.sin(b) * L * .6, .03, .03], [x + Math.cos(b) * L * 1.2, t.y0 + h + .4, z + Math.sin(b) * L * 1.2, .01, .01]], rows: 5, cols: 5, col: hex(S.bark[1]), mat: [.1, .6, 14, 0] }); for (let k = 0; k < 15; k++) { const q = L * (.4 + R() * .9); leaf2(lf, [x + Math.cos(b) * q, t.y0 + h + .2 + R() * .3, z + Math.sin(b) * q + (R() - .5) * .3], [R() - .5, .1, R() - .5], [0, 1, 0], .26 + R() * .18, .075, cols[k % 3]); } }
    if (S.fogD > .055 && R() < .6) g.tube({ path: [[x + t.r, t.y0 + 6, z, .03, .03], [x + t.r + .7, t.y0 + 3, z + .3, .025, .025], [x + t.r + .4, t.y0 + 1.2, z + .8, .02, .02], [x + t.r + 1.2, t.y0 + 5, z + 1.4, .03, .03]], rows: 18, cols: 5, col: hex('#4c4a26'), mat: [.1, .6, 14, 0] });
  }
  // 遠景樹幹
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + R() * .1, d = 30 + R() * 7; trunk(g, Math.cos(a) * d, Math.sin(a) * d, .3 + R() * .3, 22, S, R, { rows: 8 }); }
  const free = (x, z, r) => !F.trees.some(t => Math.hypot(t.x - x, t.z - z) < t.r + r);
  // 落葉、幼苗、蕨類
  for (let i = 0; i < 9000; i++) { const q = i < 6000 ? 26 : 46, x = (R() - .5) * q, z = (R() - .5) * q, b = R() * TAU; (i < 6000 ? leaf2 : leafCard)(lf, [x, gH(x, z) + .015 + R() * .03, z], [Math.cos(b), R() * .3, Math.sin(b)], [R() * .5, 1, R() * .5], .09 + R() * .11, .024 + R() * .026, c3(c3(lit, hex('#c58a3e'), R()), cols[0], R() < .15 ? .8 : 0)); }
  for (let i = 0; i < 95 * S.fern + 30; i++) { const x = (R() - .5) * 48, z = (R() - .5) * 48; if (Math.hypot(x, z) < 1.8 || !free(x, z, .25)) continue; fern(lf, x, gH(x, z), z, .35 + R() * .5, R, [cols[0], cols[1]], 7); }
  for (let i = 0; i < 420; i++) { const x = (R() - .5) * 46, z = (R() - .5) * 46, y = gH(x, z), n = 4 + R() * 5; if (Math.hypot(x, z) < 1.2) continue; for (let k = 0; k < n; k++) { const b = R() * TAU; leaf2(lf, [x, y + .05 + k * .07, z], [Math.cos(b), .5, Math.sin(b)], [0, 1, 0], .16 + R() * .18, .05, cols[k % 3]); } }
  for (let i = 0; i < 7 * S.treefern; i++) { const a = R() * TAU, d = 5 + R() * 15, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, .8)) continue; const h = 2 + R() * 1.8, y = gH(x, z); g.tube({ path: [[x, y - .2, z, .12, .12], [x + .06, y + h * .5, z, .09, .09], [x, y + h, z, .08, .08]], rows: 10, cols: 9, col: hex('#3a2c1c'), mat: [.05, 1.2, 20, 0] }); F.solids.push([x, z, .4]); fern(lf, x, y + h, z, 1.9, R, [cols[0], cols[1]], 13); }
  for (let i = 0; i < 26; i++) { const x = (R() - .5) * 44, z = (R() - .5) * 44, r = .12 + R() * .4; if (!free(x, z, r + .2) || Math.hypot(x, z) < 2) continue; g.ball([x, gH(x, z) + r * .1, z], [r * (1 + R() * .5), r * .6, r], c3(hex('#6d6a62'), moss, R() * .8), [.08, 1.2, 8, 0], 8, 11); if (r > .3) F.solids.push([x, z, r + .15]); }

  // ── 採集點 ──
  const pick = F.trees.filter(t => { const d = Math.hypot(t.x, t.z); return d > 4.5 && d < 17 && t.r > .18; }).sort(() => R() - .5);
  const far = (x, z) => F.spots.every(s => Math.hypot(s.x - x, s.z - z) > 4);
  let nSap = 0; for (const t of pick) {
    if (nSap >= 6) break; if (!far(t.x, t.z)) continue; nSap++;
    const a = Math.atan2(-t.z, -t.x) + (R() - .5) * 1.6, h = 1.15 + R() * .45, dir = [Math.cos(a), 0, Math.sin(a)], rad = t.r * 1.02;
    const at = (da, y, k) => [t.x + Math.cos(a + da) * (rad + k), t.y0 + .3 + y, t.z + Math.sin(a + da) * (rad + k)];
    // 流樹液的傷口：深色濕痕與泡沫
    g.grid(34, 10, (u, v) => { const w = .1 * Math.pow(sstep(-.04, .16, u), .5) * (Math.pow(1 - u, 1.3) + .3 * noise(u * 7, t.x) + .1) * (u > .97 ? .1 : 1) / t.r; return at((v - .5) * w * (1 + .5 * (noise(u * 14, v > .5 ? 3 : 8) - .5)) + .06 * Math.sin(u * 5), h + .13 - u * .7, .03 + .03 * (1 - Math.pow(v * 2 - 1, 2)) - .02); }, (p, u, v) => c3(hex('#140a04'), hex('#321a08'), noise(u * 11, v * 5)), [.82, .7, 34, 0]);
    for (let i = 0; i < 44; i++) g.ball(at((R() - .5) * .3 / t.r * .3, h + .12 - R() * .22, .045), .0015 + R() * .0035, hex('#b98f4a'), [.9, 0, 1, 0], 5, 7);
    F.spots.push({ kind: 'sap', x: t.x, z: t.z, p: at(0, h, .05), n: dir, r: t.r, label: '流樹液的樹幹' });
  }
  for (let i = 0; i < 60 && F.spots.filter(s => s.kind == 'log').length < 3; i++) { // 朽木
    const a = R() * TAU, d = 5 + R() * 10, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 1.3) || !far(x, z)) continue;
    const b = R() * Math.PI, L = 1.3, dx = Math.cos(b), dz = Math.sin(b), r = .24, y = gH(x, z) + r * .7;
    g.grid(26, 20, (u, v) => { const q = (u - .5) * 2 * L, c = v * TAU, rr = r * (1 + .16 * (noise(q * 3, Math.cos(c) * 2, Math.sin(c) * 2) - .5)) * (u < .02 || u > .98 ? .5 : 1); return [x + dx * q - dz * Math.cos(c) * rr, y + Math.sin(c) * rr, z + dz * q + dx * Math.cos(c) * rr]; }, p => c3(c3(hex('#5b4129'), hex('#33241a'), noise(p[0] * 6, p[1] * 6, p[2] * 6)), hex('#4d6d22'), sstep(.02, .2, p[1] - y) * sstep(.4, .65, noise(p[0] * 3, 7, p[2] * 3))), [.08, 1.3, 13, 0], true);
    for (let k = 0; k < 9; k++) { const q = (R() - .5) * 2.1, s = R() < .5 ? -1 : 1; g.ball([x + dx * q - dz * s * r, y + .03 + R() * .1, z + dz * q + dx * s * r], [.07 + R() * .04, .014, .07 + R() * .03], c3(hex('#b9803e'), hex('#e6cfa0'), R()), [.2, .4, 20, 0], 6, 10); }
    for (const q of [-.7, 0, .7]) F.solids.push([x + dx * q, z + dz * q, .42]);
    F.spots.push({ kind: 'log', x, z, p: [x, y + r, z], n: [-dz, .5, dx], r: .3, label: '腐朽倒木' });
  }
  if (night) for (let i = 0; i < 80; i++) { // 夜間燈光誘集
    const a = R() * TAU, d = 9 + R() * 5, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 1.4) || !far(x, z)) continue;
    const y = gH(x, z), t = Math.atan2(-z, -x), sx = -Math.sin(t), sz = Math.cos(t);
    for (const s of [-1, 1]) g.tube({ path: [[x + sx * s, y - .1, z + sz * s, .02, .02], [x + sx * s, y + 2.1, z + sz * s, .02, .02]], rows: 2, cols: 6, col: hex('#777777'), mat: [.6, 0, 1, .5] });
    g.grid(14, 16, (u, v) => [x + sx * (v - .5) * 1.96 + Math.cos(t) * .05 * Math.sin(v * 9 + u * 4), y + .15 + u * 1.85, z + sz * (v - .5) * 1.96 + Math.sin(t) * .05 * Math.sin(v * 9 + u * 4)], hex('#f4f4ee'), [.1, 0, 1, 2]);
    F.lamp = [x + Math.cos(t) * .45, y + 1.9, z + Math.sin(t) * .45]; g.ball(F.lamp, [.05, .08, .05], hex('#ffffff'), [0, 0, 1, 2]); F.solids.push([x, z, .5]);
    F.spots.push({ kind: 'lamp', x, z, p: [x + Math.cos(t) * .07, y + 1.05, z + Math.sin(t) * .07], n: [Math.cos(t), 0, Math.sin(t)], r: .1, label: '燈光誘集的白布' }); break;
  }
  for (let i = 0; i < 60; i++) { const a = R() * TAU, d = 5 + R() * 9, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, .6) || !far(x, z)) continue; const y = gH(x, z); for (let k = 0; k < 150; k++) { const b = R() * TAU, q = R() * .5; leaf2(lf, [x + Math.cos(b) * q, y + .04 + (1 - q * 2) * .14 * R(), z + Math.sin(b) * q], [Math.cos(b * 3), .2, Math.sin(b * 3)], [0, 1, 0], .16, .05, c3(lit, hex('#a5702f'), R())); } F.spots.push({ kind: 'litter', x, z, p: [x, y + .1, z], n: [0, 1, 0], r: .3, label: '厚厚的落葉堆' }); break; }
  F.mesh = [E.mesh(g), E.mesh(lf)]; F.items = [{ mesh: F.mesh[0], m: M.id() }, { mesh: F.mesh[1], m: M.id() }];
  const fc = night ? [.012, .02, .032] : S.fog.map(v => v * .62);
  F.env = night ? { L: [.4, 1, .3], LC: [.09, .13, .2], sky: [.05, .075, .12], gnd: [.012, .014, .012], fog: fc, fogD: S.fogD * .9, bgTop: [.004, .007, .014], amb: .9, box: 1, flash: 1, FC: [5.4, 4.9, 4.0], PP: F.lamp, PC: F.lamp ? [2.6, 3, 3.6] : [0, 0, 0] }
    : { L: [.35, 1, .25], LC: [3.4, 3, 2.1], sky: [.3, .36, .27], gnd: [.09, .09, .045], fog: fc, fogD: S.fogD, bgTop: S.fog.map(v => v * .8), amb: 1.15, box: 1.4, flash: .3, FC: [2.2, 2.2, 1.9] };
  F.shadow = { c: [0, 1, 0], r: 11, keep: true, dirty: true };
  F.free = () => F.mesh.forEach(m => E.free(m));
  return F;
}

// ── 擂台：倒木 ──
function buildArena(E) {
  const g = new Geo(), lf = new Geo(), R = rng(11), r = 3.3, S = SITES.tw, cols = S.leaf.map(hex);
  g.grid(120, 60, (u, v) => { const x = (u - .5) * 44, a = v * TAU, rr = r * (1 + .07 * (noise(x * .7, Math.cos(a) * 3, Math.sin(a) * 3) - .5) + .02 * Math.sin(a * 26 + noise(x * .8, 3) * 5)); return [x, Math.sin(a) * rr - r, Math.cos(a) * rr * 1.25]; }, p => c3(c3(hex('#7d6448'), hex('#3f2f20'), noise(p[0] * .8, p[1] * 5, p[2] * 5)), hex('#2e3a1c'), sstep(.5, .72, noise(p[0] * .45, 8, p[2] * .9)) * sstep(-1.6, -.3, p[1])), [.12, 1.25, 4.5, .003], true);
  for (let i = 0; i < 26; i++) { const a = -2.6 + i / 25 * 2.1 + R() * .05, d = 26 + R() * 26, x = Math.cos(a) * d * 1.4, z = Math.sin(a) * d, w = 1.2 + R() * 1.8; g.tube({ path: [[x, -16, z, w * 1.3, w * 1.3], [x + R(), 8, z, w, w], [x + R() * 2, 34, z, w * .8, w * .8]], rows: 10, cols: 12, col: hex(S.bark[i % 2]), mat: [.05, 1, 1.6, .001] }); }
  g.grid(20, 30, (u, v) => { const x = (v - .5) * 150, z = 16 - u * 80; return [x, -9 + noise(x * .1, 1, z * .1) * 3, z]; }, p => c3(hex('#4a3a1e'), hex('#38521c'), noise(p[0] * .3, 2, p[2] * .3)), [.05, 1, 2, 0]);
  for (let i = 0; i < 34; i++) fern(lf, (R() - .5) * 60, -7.5, -6 - R() * 22, 4 + R() * 3, R, [cols[0], cols[1]], 8, true);
  for (let i = 0; i < 500; i++) { const x = (R() - .5) * 90, z = -10 - R() * 34; leafCard(lf, [x, 9 + R() * 16, z], [R() - .5, -.2, R() - .5], [0, 1, 0], 2 + R() * 2, .8, cols[i % 3]); }
  for (let i = 0; i < 26; i++) { const x = (R() - .5) * 34; if (Math.abs(x) < 8) continue; g.ball([x, .02, (R() - .3) * 2.5], [.4 + R() * .3, .07, .4], c3(hex('#c78f46'), hex('#ead6a8'), R()), [.2, .4, 8, 0], 8, 12); }
  const items = [{ mesh: E.mesh(g), m: M.id() }, { mesh: E.mesh(lf), m: M.id() }];
  return { items, env: { L: [-.35, 1, .55], LC: [2.5, 2.25, 1.75], sky: [.4, .48, .46], gnd: [.13, .13, .07], fog: [.075, .108, .072], focusFog: true, fogD: .033, bgTop: [.36, .45, .28], amb: .85, box: 3 } };
}
// ── 飼育箱剖面 ──
function buildTank(E, mode) {
  const g = new Geo(), lf = new Geo(), R = rng(5), so = hex('#3a2416'), sd = hex('#21130b');
  if (mode == 'under') { // 地下：剖面土壁＋蛹室／食痕
    const hol = (x, y) => 3.1 * Math.pow(Math.max(0, 1 - (x * x / 17 + y * y / 9.6)), .6);
    g.grid(110, 130, (u, v) => { const x = (v - .5) * 26, y = (.5 - u) * 30; return [x, y, -hol(x, y) - .35 * noise(x * 1.7, y * 1.7) - .18 * noise(x * 5, y * 5)]; }, p => c3(c3(so, sd, noise(p[0] * 2.4, p[1] * 2.4)), hex('#7a5230'), sstep(.7, .86, noise(p[0] * 3.3 + 7, p[1] * 3.3)) * .8), [.12, 1.2, 5, 0]);
    for (let i = 0; i < 420; i++) { const x = (R() - .5) * 22, y = (R() - .5) * 24, h = hol(x, y), s = .06 + R() * .22; { const b = R() * TAU, n = g.n; g.shell({ st: [[-s * 1.6, s * .3, s * .3, s * .3], [0, s * .5, s * .35, s * .35], [s * 1.6, s * .25, s * .2, s * .2]], rows: 3, cols: 6, col: c3(hex('#6b472a'), hex('#a67c4c'), R()), mat: [.1, .9, 9, 0], warp: p => [x + p[2] * Math.cos(b) - p[1] * Math.sin(b), y + p[2] * Math.sin(b) + p[1] * Math.cos(b), -h - .15 + p[0]] }); } }
    for (let i = 0; i < 40; i++) { const x = (R() - .5) * 7, y = -2.6 + Math.abs(x) * .12 + R() * .35; g.ball([x, y, -.5 - R() * 1.4], [.17, .12, .13], hex('#24140b'), [.3, .4, 8, 0], 6, 8); }
  } else {
    g.grid(70, 70, (u, v) => { const x = (v - .5) * 34, z = (u - .5) * 34; return [x, noise(x * .7, 1, z * .7) * .35 + noise(x * 2.4, 2, z * 2.4) * .12 - .3, z]; }, p => c3(c3(so, sd, noise(p[0] * 2.4, 1, p[2] * 2.4)), hex('#7a5230'), sstep(.68, .85, noise(p[0] * 2.6, 5, p[2] * 2.6)) * .8), [.1, 1.2, 5, 0]);
    g.grid(40, 26, (u, v) => { const x = (u - .5) * 15, a = v * TAU, rr = 1.15 * (1 + .12 * noise(x, Math.cos(a) * 2, Math.sin(a) * 2)) * (u < .03 || u > .97 ? .3 : 1); return [x, .7 + Math.sin(a) * rr, -5.6 + Math.cos(a) * rr + x * .1]; }, p => c3(c3(hex('#7b6247'), hex('#40301f'), noise(p[0] * 1.4, p[1] * 5, p[2] * 5)), hex('#55742a'), sstep(.55, .75, noise(p[0], 4, p[2]))), [.1, 1.25, 5, .003], true);
    // 果凍台與果凍
    g.tube({ path: [[4.6, -.2, 3.2, 1.5, 1.5], [4.6, .75, 3.2, 1.45, 1.45]], rows: 3, cols: 26, col: hex('#b58a57'), mat: [.15, .8, 7, 0], ref: [0, 0, 1] }); g.tube({ path: [[4.6, .72, 3.2, .8, .8], [4.6, 1.02, 3.2, .92, .92]], rows: 3, cols: 24, col: hex('#f3f0e6'), mat: [.6, 0, 1, 0], ref: [0, 0, 1] }); g.ball([4.6, 1.02, 3.2], [.84, .14, .84], hex('#c9881d'), [.95, .1, 4, 0]);
    for (let i = 0; i < 90; i++) { const b = R() * TAU, x = (R() - .5) * 28, z = (R() - .5) * 26; leaf2(lf, [x, .1, z], [Math.cos(b), .15, Math.sin(b)], [0, 1, 0], 1.6 + R(), .48, c3(hex('#6b431d'), hex('#a8742f'), R())); }
  }
  const items = [{ mesh: E.mesh(g), m: M.id() }, { mesh: E.mesh(lf), m: M.id() }];
  return { items, env: mode == 'under' ? { L: [-.45, .8, 1], LC: [2.1, 1.9, 1.6], sky: [.3, .29, .28], gnd: [.1, .08, .06], fog: [.05, .034, .024], amb: .8, box: 3 } : { L: [-.45, 1, .5], LC: [2.2, 2.05, 1.8], sky: [.4, .42, .42], gnd: [.12, .1, .07], fog: [.08, .075, .06], fogD: .02, bgTop: [.2, .2, .17], amb: .8, box: 3.4 } };
}
// ── 標本台 ──
function buildBoard(E) { const g = new Geo(); g.grid(1, 1, (u, v) => [(u - .5) * 120, 0, (v - .5) * 120], hex('#c9c7bf'), [.08, .25, 3, 0]); return { items: [{ mesh: E.mesh(g), m: M.id() }], env: { L: [-.5, 1, .45], LC: [1.5, 1.45, 1.35], sky: [.5, .54, .6], gnd: [.16, .15, .13], fog: [.6, .6, .57], fogD: .0015, amb: .6, box: 4 } }; }
