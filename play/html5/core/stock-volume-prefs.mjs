// Preserve the original native preview's persisted two-field volume contract.
import {stockSettingsDefaults,stockSettingsRows} from "./stock-settings-state.mjs";

export const STOCK_VOLUME_PREFS_KEY="bvn33-native-private-volumes";
const volumeKeys=["soundVolume","bgmVolume"];
export const STOCK_VOLUME_PREFS_DEFAULTS=Object.freeze(
  Object.fromEntries(volumeKeys.map(key=>[key,stockSettingsDefaults[key]])),
);
const allowed=Object.fromEntries(volumeKeys.map(key=>[
  key,new Set(stockSettingsRows.find(row=>row.key===key).options.map(option=>option.value)),
]));
const valid=(key,value)=>allowed[key].has(value);
const resolveStorage=storage=>typeof storage==="function"?storage():storage;

export function validateStockVolumePrefs(raw){
  return Object.freeze(Object.fromEntries(volumeKeys.map(key=>[
    key,valid(key,raw?.[key])?raw[key]:STOCK_VOLUME_PREFS_DEFAULTS[key],
  ])));
}

export function loadStockVolumePrefs(storage){
  try{
    return validateStockVolumePrefs(JSON.parse(resolveStorage(storage)?.getItem(STOCK_VOLUME_PREFS_KEY)));
  }catch{
    return STOCK_VOLUME_PREFS_DEFAULTS;
  }
}

export function saveStockVolumePrefs(storage,values){
  try{
    const snapshot={soundVolume:values?.soundVolume,bgmVolume:values?.bgmVolume};
    if(!volumeKeys.every(key=>valid(key,snapshot[key])))return false;
    const target=resolveStorage(storage);
    if(!target)return false;
    target.setItem(STOCK_VOLUME_PREFS_KEY,JSON.stringify(snapshot));
    return true;
  }catch{
    return false;
  }
}
