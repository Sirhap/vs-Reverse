// Actual no-parameter Mode12 select-grid positions and source observations.
// This is test expectation data, not runtime fighter/AI logic.
const spec=(id,tap,intro,late,hitFrames,damage,hitType,hitx,samples=[8064],extra={})=>
 Object.freeze({id,tap,intro,late,hitFrames,damage,hitType,hitx,samples,...extra});
const entries=[
 spec("sakura",[690,125],1078,170,[162,163],30,2,3,[8064,16128]),
 spec("lee",[689,267],1139,160,[150,151],20,2,3,[8064,2048]),
 spec("neji",[620,267],1139,133,[124,125],20,2,2,[8064,3304],{adjacent:[3304,8064]}),
 spec("kakashi",[757,267],1310,153,[143,144],30,2,3,[8064,16128]),
 spec("renji",[180,125],1186,143,[135,136],20,1,2),
 spec("ichigo_zero",[40,345],730,110,[102,103],40,1,3),
 spec("gaara",[525,292],1173,137,[128,129],30,2,1),
 spec("temari",[455,292],1098,191,[180,181,182],30,2,3),
 spec("killerbee",[620,345],1163,154,[147,148],20,2,3),
 spec("sasuke_xz",[760,198],1446,188,[181,182],20,1,4),
 spec("karin",[690,198],1135,176,[167,168],20,2,4),
 spec("juggo",[620,198],1239,131,[121,122],40,2,2),
 spec("itachi",[525,218],1100,148,[139,140],30,1,1),
 spec("naruto_xianren",[760,418],1228,150,[148,149],30,2,1,[8064],{earlyStrike:true}),
 spec("jiraiya",[760,345],1179,143,[134,135],20,2,3),
 spec("orochimaru",[690,345],1201,174,[166,167],20,1,2),
 spec("pain",[525,365],1296,181,[172,173],30,1,4),
 spec("konan",[455,365],1082,175,[163,164,165],20,2,2,[5088]),
 spec("madara",[470,452],1095,121,[117,118],30,2,5),
 spec("ichigo_wanjie",[275,144],970,156,[148,149],30,1,2),
 spec("byakuya",[110,271],1001,143,[133,134],30,1,3),
 spec("kenpachi",[40,198],1190,146,[137,138],40,1,3),
 spec("ikkaku",[113,198],990,163,[155,156],50,1,2,[2778]),
 spec("toushirou",[40,271],1019,160,[151,152],30,1,2),
 spec("toushirou_wanjie",[260,271],1188,162,[152,153,154,155],30,1,3),
 spec("byakuya_wanjie",[345,291],1115,173,[158,159,160,161,162],20,1,3,[29191]),
 spec("mayuri",[180,271],1146,157,[146,147],20,2,3),
 spec("ulquiorra",[110,418],976,126,[120,121],20,2,5),
 spec("yin",[180,198],1074,162,[153,154],20,2,5),
 spec("aizen",[330,450],1608,190,[180,181],30,1,3),
 spec("didala",[455,217],1074,132,[127,128],20,2,4),
 spec("grimmjow",[40,417],982,143,[136,137],30,2,1),
 spec("soifon",[180,345],249,383,[376,377],20,2,2),
 spec("ichigo_neixu",[275,364],1186,186,[177,178],30,1,3),
 spec("ichigo_xuhua_half",[345,364],1101,156,[152,153],30,1,3),
 spec("kenshin",[400,450],993,166,[158,159],20,2,2),
];
const modes=new Map(entries.map(row=>["open-cpu-"+row.id.replaceAll("_","-"),row]));
export const readTeamCpuFirstFixture=mode=>modes.get(mode==="open-cpu-ichigo-zero-lethal"?"open-cpu-ichigo-zero":mode)??null;
