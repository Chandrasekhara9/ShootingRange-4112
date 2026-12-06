import {weapons,optionsFor} from "../packages/web/src/web/game/weapons";
import {assetsFor,modelLabel} from "../packages/web/src/web/game/assets";
const root="/home/user/shooting-range/packages/web/public/data/";
await Bun.write(root+"weapons.json",JSON.stringify(weapons,null,2));
await Bun.write(root+"attachment-compatibility.json",JSON.stringify(weapons.map(w=>({id:w.id,name:w.name,kind:w.kind,...optionsFor(w)})),null,2));
await Bun.write(root+"asset-status.json",JSON.stringify(weapons.map(w=>({slot:w.slot,id:w.id,name:w.name,kind:w.kind,modelStatus:modelLabel(w),detailedModelMissing:assetsFor(w).model?.detail!=="Textured",...assetsFor(w)})),null,2));
console.log({slots:weapons.length,models:weapons.filter(w=>assetsFor(w).model).length,textured:weapons.filter(w=>assetsFor(w).model?.detail==="Textured").length,photos:weapons.filter(w=>assetsFor(w).photo).length});