// Companion to the signed original generic #2219 bitmap, NOT a replacement.
// Lists original move labels, not a new admission of unsupported game modes.
const shared=[
  ["移动 / 防御","A / D 移动，S 防御；K 跳跃／二段跳；高台 S+K 下穿。"],
  ["瞬步","地面 L 消耗20体力；空中 L 消耗30体力，受原动作窗口限制。"],
  ["近身投技","横方向+J / U（前置原身体、面向、距离正确）；不满足转普通攻击／技能。"],
  ["必杀气量","I / W+I（有该动作时）100气；S+I 300气；需原动作授权。"],
];
const sheets={
  ichigo:{name:"黑崎·一护（普通）",rows:[
    ["地面","J → J → J；W/S+J 方向砍技；U、W/S+U 技能。"],
    ["空中","J 跳砍，U 跳技能；依原授权可接 U；无空中 I。"],
    ["必杀","I 必杀，W+I 上必杀，S+I 超必杀。"],
    ["变身","J+K 卍解；S+J+K 半虚，各300气。后续形态另验。"],
    ["援助 / 爆气","可行动 O 召援（按选中辅助及资源），受击 O 爆气。"],
    ["鬼步","现世 S+L 地面鬼步／空中鬼下，W+L 鬼上：60气、80体力；W+L 原普通瞬步授权可先扣20／30。地面独立鬼步效果已恢复；主鬼步缺原声，不用 L 声替代。"],
  ]},
  rukia:{name:"朽木·露琪亚 义骸",rows:[
    ["地面","J → J → J；W/S+J 方向砍技；U、W/S+U 技能。"],
    ["空中","J 跳砍（独立循环）、U 跳技能；空中 I 必杀（100气），依源下落窗口。"],
    ["必杀","I 必杀，S+I 超必杀；本形态无 W+I。"],
    ["变身","J+K 始解（300气），随后参考始解招表。"],
    ["援助 / 爆气","地面可行动 O 召选中魂，满100援助气；受击 O 爆气。现世训练 P2 Numpad6 真召我爱罗，两援助气独立。"],
    ["鬼步","现世 S+L 地面鬼步／空中鬼下，W+L 鬼上：60气、80体力；W+L 原普通瞬步授权可先扣20／30。地面独立鬼步效果已恢复；主鬼步缺原声，不用 L 声替代。"],
  ]},
  rukia_shijie:{name:"朽木·露琪亚 始解",rows:[
    ["地面","J → J → J → J；W/S+J 方向砍技；U、W/S+U 技能。"],
    ["空中","J 跳砍，U 跳技能（F95 可接 U）；无空中 I。"],
    ["必杀","I 必杀，W+I 上必杀，S+I 超必杀（随距离多段）。"],
    ["变身","本形态无变身入口。"],
    ["援助 / 爆气","地面可行动 O 召选中魂，满100援助气；受击 O 爆气。现世训练 P2 Numpad6 真召我爱罗，两援助气独立。"],
    ["鬼步","现世 S+L 地面鬼步／空中鬼下，W+L 鬼上：60气、80体力；W+L 原普通瞬步授权可先扣20／30。地面独立鬼步效果已恢复；主鬼步缺原声，不用 L 声替代。"],
  ]},
};
export function createRepresentativeMoveListPanel(canvas){
  let shown=null,panel=null;
  function hide(){panel?.remove();panel=null;shown=null;}
  return Object.freeze({update(id){
    if(id===shown)return;
    hide();
    const sheet=Object.hasOwn(sheets,id)?sheets[id]:null;
    if(!sheet)return;
    const doc=canvas.ownerDocument,node=doc.createElement("section");
    node.id="representative-move-list";node.dataset.fighter=id;
    const title=doc.createElement("h2");title.textContent=sheet.name+" · 出招索引";
    const scope=doc.createElement("p");scope.textContent="默认1P键位（自定义键位见设置）。此表对应原版训练已登记动作，不代表小队、其他场景、全部形态或辅助均已准入。";
    const list=doc.createElement("dl");
    for(const [key,value] of [...sheet.rows,...shared]){
      const term=doc.createElement("dt"),description=doc.createElement("dd");
      term.textContent=key;description.textContent=value;list.append(term,description);
    }
    node.append(title,scope,list);canvas.after(node);panel=node;shown=id;
  },dispose:hide});
}
