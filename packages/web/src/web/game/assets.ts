import type { Weapon } from "./weapons";
export type AssetCredit = {path:string; identity:string; match:"exact"|"family"; source:string; author:string; license:string; licenseUrl:string; changes:string};
export type ModelAsset = AssetCredit & {detail:"Textured"|"Low-poly"|"Low-poly textured"; rotateY:number};
export type WeaponAssets = {model?:ModelAsset; photo?:AssetCredit};
export const assetLibrary: Record<string,WeaponAssets> = {
  "Silent Nail Gun": {
    "model": {
      "path": "/models/silent-nailgun.glb",
      "identity": "Silent nail gun",
      "match": "family",
      "detail": "Textured",
      "source": "https://opengameart.org/content/silent-nail-gun",
      "author": "Pavel Kutejnikov",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Converted assembled source model to GLB and oriented for web use; authored color, normal and surface textures resized to at most 1024 pixels. Detached spare magazine and ammunition props omitted where present.",
      "rotateY": 0
    }
  },
  "Hunting Rifle": {
    "model": {
      "path": "/models/hunting-rifle.glb",
      "identity": "Generic hunting rifle",
      "match": "family",
      "detail": "Textured",
      "source": "https://opengameart.org/content/hunting-rifle",
      "author": "Lucian Pavel",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted assembled source model to GLB and oriented for web use; authored color, normal and surface textures resized to at most 1024 pixels. Detached spare magazine and ammunition props omitted where present.",
      "rotateY": 3.141592653589793
    }
  },
  "Lee Enfield": {
    "model": {
      "path": "/models/lee-enfield.glb",
      "identity": "Lee Enfield bolt-action rifle",
      "match": "exact",
      "detail": "Textured",
      "source": "https://opengameart.org/content/bolt-action-rifle-lee-enfield",
      "author": "Lucian Pavel",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted assembled source model to GLB and oriented for web use; authored color, normal and surface textures resized to at most 1024 pixels. Detached spare magazine and ammunition props omitted where present.",
      "rotateY": 3.141592653589793
    }
  },
  "AK47": {
    "model": {
      "path": "/models/ak47.glb",
      "identity": "AK-47",
      "match": "exact",
      "detail": "Textured",
      "source": "https://3dmodelscc0.itch.io/free-cc0-guns-explosives-pack",
      "author": "3dmodelscc0; GLB conversion by BoQsc",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted to GLB, normalized for web use; materials adjusted and textures resized where present.",
      "rotateY": 0
    },
    "photo": {
      "path": "/photos/ak47.webp",
      "identity": "AK-47",
      "source": "https://commons.wikimedia.org/wiki/File:AK-47_type_II_noBG.png",
      "author": "User:Nemo5576",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "changes": "Resized and converted to WebP; same source license.",
      "match": "exact"
    }
  },
  "M4A1": {
    "model": {
      "path": "/models/m4a1.glb",
      "identity": "M4A1",
      "match": "exact",
      "detail": "Textured",
      "source": "https://3dmodelscc0.itch.io/free-cc0-guns-explosives-pack",
      "author": "3dmodelscc0; GLB conversion by BoQsc",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted to GLB, normalized for web use; materials adjusted and textures resized where present.",
      "rotateY": 0
    },
    "photo": {
      "path": "/photos/m4.webp",
      "identity": "M4 carbine",
      "source": "https://commons.wikimedia.org/wiki/File:PEO_M4_Carbine_RAS_M68_CCO.png",
      "author": "Photo Courtesy of PEO Soldier",
      "license": "Public domain",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Commons:Copyright_tags",
      "changes": "Resized and converted to WebP; same source license.",
      "match": "family"
    }
  },
  "Luger": {
    "model": {
      "path": "/models/luger.glb",
      "identity": "Luger",
      "match": "exact",
      "detail": "Textured",
      "source": "https://3dmodelscc0.itch.io/free-cc0-guns-explosives-pack",
      "author": "3dmodelscc0; GLB conversion by BoQsc",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted to GLB, normalized for web use; materials adjusted and textures resized where present.; detached spare magazine omitted from display",
      "rotateY": 3.141592653589793
    }
  },
  "Makarov": {
    "model": {
      "path": "/models/makarov.glb",
      "identity": "Makarov pistol",
      "match": "exact",
      "detail": "Textured",
      "source": "https://3dmodelscc0.itch.io/free-cc0-guns-explosives-pack",
      "author": "3dmodelscc0; GLB conversion by BoQsc",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted to GLB, normalized for web use; materials adjusted and textures resized where present.; detached spare magazine omitted from display",
      "rotateY": 0
    }
  },
  "Grease Gun M3": {
    "model": {
      "path": "/models/grease-gun.glb",
      "identity": "Grease gun M3",
      "match": "exact",
      "detail": "Textured",
      "source": "https://3dmodelscc0.itch.io/free-cc0-guns-explosives-pack",
      "author": "3dmodelscc0; GLB conversion by BoQsc",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted to GLB, normalized for web use; materials adjusted and textures resized where present.",
      "rotateY": 0
    }
  },
  "Suomi KP": {
    "model": {
      "path": "/models/suomi-kp.glb",
      "identity": "Suomi KP",
      "match": "exact",
      "detail": "Textured",
      "source": "https://3dmodelscc0.itch.io/free-cc0-guns-explosives-pack",
      "author": "3dmodelscc0; GLB conversion by BoQsc",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted to GLB, normalized for web use; materials adjusted and textures resized where present.",
      "rotateY": 0
    }
  },
  "Pump Shotgun": {
    "model": {
      "path": "/models/pump-shotgun.glb",
      "identity": "Generic pump shotgun",
      "match": "family",
      "detail": "Textured",
      "source": "https://3dmodelscc0.itch.io/free-cc0-guns-explosives-pack",
      "author": "3dmodelscc0; GLB conversion by BoQsc",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted to GLB, normalized for web use; materials adjusted and textures resized where present.",
      "rotateY": 0
    }
  },
  "Scoped Rifle": {
    "model": {
      "path": "/models/scoped-rifle.glb",
      "identity": "Generic scoped sniper rifle",
      "match": "family",
      "detail": "Textured",
      "source": "https://3dmodelscc0.itch.io/free-cc0-guns-explosives-pack",
      "author": "3dmodelscc0; GLB conversion by BoQsc",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted to GLB, normalized for web use; materials adjusted and textures resized where present.",
      "rotateY": 0
    }
  },
  "Six-shot Revolver": {
    "model": {
      "path": "/models/revolver-candidate.glb",
      "identity": "Six-shot revolver",
      "match": "family",
      "detail": "Textured",
      "source": "https://opengameart.org/content/revolver-game-asset",
      "author": "loafbrr_1",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted to GLB; removed detached ammunition props, kept assembled revolver and loaded rounds; static rest pose, oriented for web use. Authored 1K color, normal and metallic/roughness textures.",
      "rotateY": 0
    }
  },
  "Double-barreled Machine Gun": {
    "model": {
      "path": "/models/double-barrel-mg.glb",
      "identity": "Double-barreled Machine Gun",
      "match": "family",
      "detail": "Textured",
      "source": "https://opengameart.org/content/double-barreled-machine-gun",
      "author": "Pavel Kutejnikov",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "changes": "Converted original assembled geometry to GLB, normalized orientation; source textures resized to at most 1024px. Authored color, normal and metallic/roughness textures preserved. No source sounds included.",
      "rotateY": 0
    }
  },
  "Flamethrower": {
    "model": {
      "path": "/models/flamethrower.glb",
      "identity": "Flamethrower",
      "match": "family",
      "detail": "Textured",
      "source": "https://opengameart.org/content/flamethrower-pbrunity-cc0",
      "author": "Lucian Pavel",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "changes": "Converted original assembled geometry to GLB, normalized orientation; source textures resized to at most 1024px. Authored color, normal and metallic/roughness textures preserved. No source sounds included.",
      "rotateY": 0
    }
  },
  "Beretta 92": {
    "model": {
      "path": "/models/beretta-92.glb",
      "identity": "Beretta 92",
      "match": "exact",
      "detail": "Textured",
      "source": "https://opengameart.org/content/textured-pistol",
      "author": "Lotnik",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
      "changes": "Converted original assembled geometry to GLB, normalized orientation; source textures resized to at most 1024px. Authored diffuse and specular textures; specular inverted into roughness. No authored normal map.",
      "rotateY": 0
    }
  }
};
export function assetsFor(w:Weapon):WeaponAssets {return assetLibrary[w.name] || {};}
export function modelLabel(w:Weapon) {
 const m=assetsFor(w).model;
 return m ? `${m.detail} 3D${m.match === "family" ? " · generic source model" : ""}` : "3D model unavailable";
}
