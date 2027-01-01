"""Browser entry points and switches that are actually understood by each character."""
from dataclasses import dataclass, field
from pathlib import Path


@dataclass(frozen=True)
class Case:
    script: str
    env: dict[str, str] = field(default_factory=dict)
    capture_dir: bool = False


@dataclass(frozen=True)
class Suite:
    cases: dict[str, Case]
    shot_env: str
    # Didala historically includes newly added, standalone browser scripts.
    discover_glob: str | None = None


DIDALA_ENTRY = "stock-default-didala-ground.browser.mjs"
DIDALA_ROUTES = "touch jump air-j air-u air-dash dash-energy-brake throws throws-keyboard guard guard-roof-drop guard-opponent-j guard-opponent-rear guard-opponent-si guard-opponent-bomb bisha upper-bisha super-bisha super-bisha-boundary bisha-grants bisha-grant-boundaries replacement replacement-reverse replacement-energy replacement-qi replacement-overdraw assist assist-held absent-special-labels left mirror direction grants bomb up-u down-u".split()
DIDALA_MISSING = {
    "missing-air-j": "stock-didala-air-j/actor.png",
    "missing-air-u": "stock-didala-air-u/actor.png",
    "missing-throw": "stock-didala-throw2/sound-279.wav",
    "missing-bisha": "stock-didala-bisha/actor.png",
    "missing-bisha-sound": "stock-didala-bisha/sound-338.wav",
    "missing-upper-bisha": "stock-didala-bisha-up/actor.png",
    "missing-upper-bisha-sound": "stock-didala-bisha-up/sound-358.wav",
    "missing-super-bisha": "stock-didala-bisha-super/actor.png",
    "missing-super-bisha-sound": "stock-didala-bisha-super/sound-384.wav",
    "missing-guard-opponent": "stock-ichigo-guard/ichigo.png",
    "missing-guard-fire": "stock-fire-guard/guard.png",
    "missing-replacement": "stock-naruto-replacement/effects.png",
    "missing-replacement-sound": "stock-naruto-replacement/snd_fz.wav",
}

IKKAKU_ENTRY = "stock-default-ikkaku-chain.browser.mjs"

SUITES = {
    "mayuri": Suite({"source-j2": Case("original-stock-mayuri-j2.browser.mjs"),
        "source-j3": Case("original-stock-mayuri-j3.browser.mjs"),
        "source-down-j": Case("original-stock-mayuri-down-j.browser.mjs"),
        "down-j": Case("stock-default-rooftop-rival-training.browser.mjs", {"BVN_ROOFTOP_FIGHTER":"mayuri","BVN_MAYURI_DOWN_J":"1"}),
        "down-j-missing": Case("stock-default-rooftop-rival-training.browser.mjs", {"BVN_ROOFTOP_FIGHTER":"mayuri","BVN_ROOFTOP_RIVAL_MISSING":"down-j"}),
        "j3": Case("stock-default-rooftop-rival-training.browser.mjs", {"BVN_ROOFTOP_FIGHTER":"mayuri","BVN_MAYURI_J3":"1"}),
        "j3-missing": Case("stock-default-rooftop-rival-training.browser.mjs", {"BVN_ROOFTOP_FIGHTER":"mayuri","BVN_ROOFTOP_RIVAL_MISSING":"j3"}),
        "j2": Case("stock-default-rooftop-rival-training.browser.mjs", {"BVN_ROOFTOP_FIGHTER":"mayuri","BVN_MAYURI_J2":"1"}),
        "j2-missing": Case("stock-default-rooftop-rival-training.browser.mjs", {"BVN_ROOFTOP_FIGHTER":"mayuri","BVN_ROOFTOP_RIVAL_MISSING":"j2"}),
        "landing-j": Case("stock-default-rooftop-rival-training.browser.mjs", {"BVN_ROOFTOP_FIGHTER":"mayuri","BVN_MAYURI_LANDING_J":"1"})}, "BVN_MAYURI_SHOTS"),
    "byakuya": Suite({"ground-bisha-clock":Case("stock-byakuya-ground-bisha-clock.browser.mjs"),"air-i-missing-voice":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_AIR":"i","BVN_BYAKUYA_CHAIN_MISSING":"voice"}),**{f"air-i{suffix}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_AIR":"i","BVN_BYAKUYA_MIRROR":side}) for suffix,side in (("","0"),("-mirror","1"))},"source-air-bisha":Case("original-stock-byakuya-air-bisha.browser.mjs"),"air-bisha-clock":Case("stock-byakuya-air-bisha-clock.browser.mjs"),"hurt-after-fire":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_AIR":"hurt-after-fire"}),"air-dash-hurt":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_AIR":"dash-hurt"}),**{f"air-dash{suffix}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_AIR":"dash","BVN_BYAKUYA_MIRROR":side}) for suffix,side in (("","0"),("-mirror","1"))},
                       **{f"air-dash-missing-{k}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_AIR":"dash","BVN_BYAKUYA_CHAIN_MISSING":k}) for k in ("manifest","atlas")},
                       **{f"hurt-{k}": Case("stock-default-byakuya-chain.browser.mjs",
                       {"BVN_BYAKUYA_AIR":"hurt-"+k}) for k in ("low","high")},
                       "jump": Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_AIR":"jump"}),
                       **{f"landing-j{suffix}": Case("stock-default-byakuya-chain.browser.mjs",
                       {"BVN_BYAKUYA_AIR":"landing","BVN_BYAKUYA_MIRROR":side}) for suffix,side in (("","0"),("-mirror","1"))},
                       "direction-grants":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_DIRECTION":"grants"}), **{f"direction-{k}{suffix}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_DIRECTION":k,"BVN_BYAKUYA_MIRROR":str(m)}) for k in ("down","up") for m,suffix in ((0,""),(1,"-mirror"))},
                       **{f"direction-missing-{k}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_DIRECTION":"down","BVN_BYAKUYA_CHAIN_MISSING":k}) for k in ("manifest","atlas","voice")}, "direction-j-clock":Case("stock-byakuya-direction-j-clock.browser.mjs"), "source-air":Case("original-stock-byakuya-air.browser.mjs"), "air-clock":Case("stock-byakuya-air-clock.browser.mjs"), "air-grants":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_AIR":"grants"}), **{f"air-missing-{k}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_AIR":"u","BVN_BYAKUYA_CHAIN_MISSING":k}) for k in ("manifest","voice")}, **{f"air-{k}{s}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_AIR":k,"BVN_BYAKUYA_MIRROR":side}) for k in ("j","u") for s,side in (("","0"),("-mirror","1"))},  "gauges":Case("stock-byakuya-gauges.browser.mjs"), "walk-j-boundaries":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_GROUND_U":"walk-j"}), "direction-u-grants":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_GROUND_U":"direction-grants"}), **{f"direction-u-{k}{s}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_GROUND_U":k,"BVN_BYAKUYA_MIRROR":str(m)}) for k in ("down","up") for s,m in (("",0),("-mirror",1))}, **{f"neutral-u{k}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_GROUND_U":v,"BVN_BYAKUYA_MIRROR":str(m)}) for k,v,m in (("","true",0),("-mirror","true",1),("-grants","grants",0))}, **{f"u-missing-{k}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_GROUND_U":"true","BVN_BYAKUYA_CHAIN_MISSING":k}) for k in ("manifest","atlas","voice","magic")}, "ground-u-clock":Case("stock-byakuya-ground-u-clock.browser.mjs"), "source-ground-u":Case("original-stock-byakuya-ground-u.browser.mjs"), "source-direction-j":Case("original-stock-byakuya-direction-j.browser.mjs"), "chain":Case("stock-default-byakuya-chain.browser.mjs"), "chain-mirror":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_MIRROR":"1"}),
                       **{f"chain-missing-{k}":Case("stock-default-byakuya-chain.browser.mjs",{"BVN_BYAKUYA_CHAIN_MISSING":k}) for k in ("manifest","atlas","voice")},
                       "stock-training":Case("stock-default-rooftop-rival-training.browser.mjs",{"BVN_ROOFTOP_FIGHTER":"byakuya"}), "chain-clock": Case("stock-byakuya-chain-clock.browser.mjs"), "source-chain": Case("original-stock-byakuya-chain.browser.mjs"),
                       "source-entry": Case("original-stock-byakuya.browser.mjs")}, "BVN_BYAKUYA_SHOT"),
    "juggo": Suite({"throws":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_THROWS":"1"}),"throws-mirror":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_THROWS":"1","BVN_JUGGO_MIRROR":"1"}),"throws-missing":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_CHAIN_MISSING":"throw-art"}), "throws-clock":Case("stock-juggo-throws-clock.browser.mjs"), "source-throws":Case("original-juggo-throws.browser.mjs"), "air-dash":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_AIR_DASH":"stock"}),"air-dash-mirror":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_AIR_DASH":"stock","BVN_JUGGO_MIRROR":"1"}),"air-dash-brake":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_AIR_DASH":"brake"}),"air-dash-motion":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_AIR_DASH":"motion"}),"air-dash-missing-fx":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_CHAIN_MISSING":"dash-fx"}),"air-dash-missing-art":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_CHAIN_MISSING":"dash-art"}), **{f"air-hurt-{route}":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_AIR_HURT":route}) for route in ("natural-low","natural-high","u-interrupt","j-interrupt","u-high-miss")}, "air-u":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_AIR_U":"1"}), "air-u-mirror":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_AIR_U":"1","BVN_JUGGO_MIRROR":"1"}), "landing-j":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_LANDING_J":"1"}), "air-j":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_AIR_J":"1"}), "air-j-mirror":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_AIR_J":"1","BVN_JUGGO_MIRROR":"1"}), "air-j-missing":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_CHAIN_MISSING":"air"}), "source-air":Case("original-juggo-air.browser.mjs"), "gauges":Case("stock-juggo-gauges.browser.mjs"), "floor-priority":Case("stock-default-juggo-direction-j.browser.mjs",{"BVN_JUGGO_FLOOR_INPUT":"1"}), **{f"down-u-{k}":Case("stock-default-juggo-direction-j.browser.mjs",{"BVN_JUGGO_DOWN_U":k,"BVN_JUGGO_DIRECTION_J_MIRROR":str(int(k=="mirror"))}) for k in ("stock","mirror","miss","walk-denied","interrupt")}, **{f"down-u-missing-{k}":Case("stock-default-juggo-direction-j.browser.mjs",{"BVN_JUGGO_DOWN_U":"stock","BVN_JUGGO_DIRECTION_J_MISSING":k}) for k in ("manifest","atlas","envelope","kuwu")}, "down-u-clock":Case("stock-juggo-down-u-clock.browser.mjs"), **{f"up-u-{k}":Case("stock-default-juggo-direction-j.browser.mjs",{"BVN_JUGGO_UP_U":k,"BVN_JUGGO_DIRECTION_J_MIRROR":str(int(k=="mirror"))}) for k in ("stock","mirror","walk","chain","startup-void","air-interrupt")}, **{f"up-u-missing-{k}":Case("stock-default-juggo-direction-j.browser.mjs",{"BVN_JUGGO_UP_U":"stock","BVN_JUGGO_DIRECTION_J_MISSING":k}) for k in ("manifest","atlas","sound")}, "up-u-clock":Case("stock-juggo-up-u-clock.browser.mjs"), "source-up-u":Case("original-juggo-up-u.browser.mjs"), **{f"neutral-u-{k}":Case("stock-default-juggo-direction-j.browser.mjs",{"BVN_JUGGO_U":k,"BVN_JUGGO_DIRECTION_J_MIRROR":str(int(k=="mirror"))}) for k in ("stock","mirror","walk","chain","follow","interrupt")}, **{f"neutral-u-missing-{k}": Case("stock-default-juggo-direction-j.browser.mjs",{"BVN_JUGGO_U":"stock","BVN_JUGGO_DIRECTION_J_MISSING":k}) for k in ("manifest","atlas","cast","impact")}, "neutral-u-clock": Case("stock-juggo-neutral-u-clock.browser.mjs"), "source-down-u": Case("original-juggo-down-u.browser.mjs"), "source-neutral-u": Case("original-juggo-neutral-u.browser.mjs"), "source-chain": Case("original-juggo-chain.browser.mjs"), "source-direction-j": Case("original-juggo-direction.browser.mjs"), "direction-j-clock": Case("stock-juggo-direction-j-clock.browser.mjs"), **{f"direction-j-{k}{suffix}":Case("stock-default-juggo-direction-j.browser.mjs",{"BVN_JUGGO_DIRECTION_J":k,"BVN_JUGGO_DIRECTION_J_MIRROR":str(mirror)}) for k in ("down","up") for mirror,suffix in ((0,""),(1,"-mirror"))}, **{f"direction-j-{k}":Case("stock-default-juggo-direction-j.browser.mjs",{"BVN_JUGGO_DIRECTION_J":k}) for k in ("steel","grant-up","grant-down","walk-up","walk-down-denied")}, **{f"direction-j-missing-{k}":Case("stock-default-juggo-direction-j.browser.mjs",{"BVN_JUGGO_DIRECTION_J_MISSING":k}) for k in ("manifest","atlas","voice")}, "chain-clock": Case("stock-juggo-chain-clock.browser.mjs"), "chain": Case("stock-default-juggo-chain.browser.mjs"), "chain-mirror": Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_MIRROR":"1"}), **{f"chain-missing-{k}":Case("stock-default-juggo-chain.browser.mjs",{"BVN_JUGGO_CHAIN_MISSING":k}) for k in ("manifest","atlas","voice")}, "stock": Case("original-stock-juggo.browser.mjs"), "dash": Case("stock-juggo-dash.browser.mjs")}, "BVN_JUGGO_SHOT"),
    "temari": Suite({"source-up-j":Case("original-temari-up-j.browser.mjs"),"up-j-clock":Case("stock-temari-up-j-clock.browser.mjs"),"up-j":Case("stock-default-rooftop-rival-training.browser.mjs",{"BVN_ROOFTOP_FIGHTER":"temari","BVN_TEMARI_UP_J":"1"}),"up-j-missing":Case("stock-default-rooftop-rival-training.browser.mjs",{"BVN_ROOFTOP_FIGHTER":"temari","BVN_ROOFTOP_RIVAL_MISSING":"upJ"}),"down-j-clock":Case("stock-temari-down-j-clock.browser.mjs"),"down-j":Case("stock-default-rooftop-rival-training.browser.mjs",{"BVN_ROOFTOP_FIGHTER":"temari","BVN_TEMARI_DOWN_J":"1"}),"down-j-missing":Case("stock-default-rooftop-rival-training.browser.mjs",{"BVN_ROOFTOP_FIGHTER":"temari","BVN_ROOFTOP_RIVAL_MISSING":"downJ"}),"source-down-j":Case("original-temari-down-j.browser.mjs"),"source-chain":Case("original-temari-chain.browser.mjs"),"j2-clock":Case("stock-temari-j2-clock.browser.mjs"),"j2":Case("stock-default-rooftop-rival-training.browser.mjs",{"BVN_ROOFTOP_FIGHTER":"temari","BVN_TEMARI_J2":"1"}),"j3":Case("stock-default-rooftop-rival-training.browser.mjs",{"BVN_ROOFTOP_FIGHTER":"temari","BVN_TEMARI_J2":"3"})}, "BVN_TEMARI_SHOT"),
    "itachi": Suite({
        **{f"follow-{route}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_FOLLOW":route}) for route in ("left","mirror")},
        **{f"follow-missing-{kind}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_GROUND_MISSING":"stock-itachi-up-u-follow/"+file}) for kind,file in (("art","actor.png"),("sound","sound-183.wav"))},
        **{f"up-j-{route}": Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_UP_J":route}) for route in ("left","mirror","late","early","open","close")},
        **{f"up-j-missing-{kind}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_GROUND_MISSING":"stock-itachi-up-j/"+file}) for kind,file in (("art","actor.png"),("sound","sound-263.wav"))},
        **{route:Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_INPUT":route}) for route in ("priority","horizontal","catch-priority","jump-link","jump-denied")},
        "gauges":Case("stock-itachi-gauges.browser.mjs"),
        "walk": Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_INPUT":"walk"}),
        "up-j-clock": Case("stock-itachi-up-j-clock.browser.mjs"),
        "up-j-source": Case("original-stock-itachi-up-j.browser.mjs"),
        "air-u-source": Case("original-stock-itachi-air-u.browser.mjs"),
        **{f"air-hurt-{r}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_AIR_HURT":r}) for r in ("natural","roof")},
        **{f"movement-{route}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_AIR_MOVEMENT":route}) for route in ("double","roof","land-j")},
        **{f"air-interrupt-{route}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_INTERRUPT":route}) for route in ("j","trade","u","void")},
        "air-brake-hurt":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_BRAKE_HURT":"1"}),
        "air-dash-clock": Case("stock-itachi-air-dash-clock.browser.mjs"),
        "air-dash-missing-clip":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_GROUND_MISSING":"stock-air-dash-fx/air.png"}),
        **{f"air-dash-{r}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_AIR_DASH":r}) for r in ("left","mirror","spent")},
        "air-u-clock": Case("stock-itachi-air-u-clock.browser.mjs"),
        "air-u-gauges": Case("stock-itachi-gauges.browser.mjs",{"BVN_ITACHI_AIR_U_GAUGES":"1"}),
        **{f"air-u-{route}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_AIR_U":route}) for route in ("left","mirror","far","chain")},
        **{f"air-u-missing-{kind}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_GROUND_MISSING":"stock-itachi-air-u/"+file}) for kind,file in (("art","actor.png"),("sound","sound-72.wav"))},
        "air-j-source": Case("original-stock-itachi-air-j.browser.mjs"),
        "air-j-clock": Case("stock-itachi-air-j-clock.browser.mjs"),
        **{f"air-j-{route}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_AIR_J":route}) for route in ("left","mirror","far")},
        **{f"air-j-missing-{kind}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_GROUND_MISSING":"stock-itachi-air-j/"+file}) for kind,file in (("art","actor.png"),("sound","sound-62.wav"))},
        "follow-clock": Case("stock-itachi-up-u-follow-clock.browser.mjs"),
        "follow-source": Case("original-stock-itachi-up-u-follow.browser.mjs"),
        "up-u-source": Case("original-stock-itachi-up-u.browser.mjs"),"up-u-clock": Case("stock-itachi-up-u-clock.browser.mjs"),
        **{f"up-u-{route}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_UP_U":route}) for route in ("left","mirror","grants")},
        **{f"up-u-missing-{kind}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_GROUND_MISSING":"stock-itachi-up-u/"+file}) for kind,file in (("art","actor.png"),("sound","sound-128.wav"))},
        "down-u-source": Case("original-stock-itachi-down-u.browser.mjs"),"down-u-clock": Case("stock-itachi-down-u-clock.browser.mjs"),
        **{f"down-u-{route}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_DOWN_U":route}) for route in ("left","mirror","grants")},
        **{f"down-u-missing-{kind}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_GROUND_MISSING":"stock-itachi-down-u/"+file}) for kind,file in (("art","actor.png"),("sound","sound-276.wav"))},
        "down-j-source": Case("original-stock-itachi-down-j.browser.mjs"),"down-j-clock": Case("stock-itachi-down-j-clock.browser.mjs"),
        **{f"down-j-{route}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_DOWN_J":route}) for route in ("left","mirror","grants")},
        **{f"down-j-missing-{kind}":Case("stock-default-itachi-ground.browser.mjs",{"BVN_ITACHI_GROUND_MISSING":"stock-itachi-down-j/"+file}) for kind,file in (("art","actor.png"),("sound","sound-142.wav"))},
        "u-clock": Case("stock-itachi-u-clock.browser.mjs"),
        "u-left": Case("stock-default-itachi-ground.browser.mjs", {"BVN_ITACHI_U": "left"}),
        "u-mirror": Case("stock-default-itachi-ground.browser.mjs", {"BVN_ITACHI_U": "mirror"}),
        "u-missing-art": Case("stock-default-itachi-ground.browser.mjs", {"BVN_ITACHI_GROUND_MISSING": "stock-itachi-neutral-u/actor.png"}),
        "u-missing-sound": Case("stock-default-itachi-ground.browser.mjs", {"BVN_ITACHI_GROUND_MISSING": "stock-itachi-neutral-u/sound-67.wav"}),
        "u-source": Case("original-stock-itachi-u.browser.mjs"),
        "chain-source": Case("original-stock-itachi-chain.browser.mjs"),
        "chain-clock": Case("stock-itachi-chain-clock.browser.mjs"),
        "chain-left": Case("stock-default-itachi-ground.browser.mjs", {"BVN_ITACHI_GROUND_ROUTE": "left"}),
        "chain-mirror": Case("stock-default-itachi-ground.browser.mjs", {"BVN_ITACHI_GROUND_ROUTE": "mirror"}),
        "chain-missing-art": Case("stock-default-itachi-ground.browser.mjs", {"BVN_ITACHI_GROUND_MISSING": "stock-itachi-chain/actor.png"}),
        "chain-missing-sound": Case("stock-default-itachi-ground.browser.mjs", {"BVN_ITACHI_GROUND_MISSING": "stock-itachi-chain/sound-113.wav"}),
    }, "BVN_ITACHI_SHOT"),
    "toushirou": Suite({"source-chain": Case("original-toushirou-j23.browser.mjs"),
        "burst-contact": Case("stock-toushirou-burst-contact.browser.mjs"),
        "burst": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"burst"}),
        "burst-mirror": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"burst","BVN_TOUSHIROU_MIRROR":"1"}),
        "missing-burst": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":"burst"}),
        **{f"direction-{route}{suffix}": Case("stock-default-toushirou-chain.browser.mjs",
           {"BVN_TOUSHIROU_DIRECTION":route,"BVN_TOUSHIROU_MIRROR":str(mirror)})
           for route in ("down","up","branch") for mirror,suffix in ((0,""),(1,"-mirror"))},
        **{f"missing-{k}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":k}) for k in ("direction","ice")},
        "source-u": Case("original-toushirou-u.browser.mjs"),
        "source-down-u": Case("original-toushirou-down-u.browser.mjs"),
        "source-up-u": Case("original-toushirou-up-u.browser.mjs"),
        "source-air": Case("original-toushirou-air.browser.mjs"),
        "source-throws": Case("original-toushirou-throws.browser.mjs"),
        **{f"wankai{suffix}":Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"wankai"+("" if suffix=="-mirror" else suffix),"BVN_TOUSHIROU_MIRROR":"1" if suffix=="-mirror" else "0"}) for suffix in ("","-mirror","-early","-walk","-low")},
        **{f"missing-{k}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":k}) for k in ("wankai","wanjie")},
        "wankai-clock":Case("stock-toushirou-wankai-clock.browser.mjs"),
        "source-wankai": Case("original-toushirou-wankai.browser.mjs"),
        "source-super-bisha": Case("original-toushirou-super-bisha.browser.mjs"),
        "source-upper-bisha": Case("original-toushirou-upper-bisha.browser.mjs"),
        "source-neutral-bisha": Case("original-toushirou-neutral-bisha.browser.mjs"),
        **{f"neutral-bisha{suffix}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"bisha"+("" if suffix=="-mirror" else suffix),"BVN_TOUSHIROU_MIRROR":"1" if suffix=="-mirror" else "0"}) for suffix in ("","-mirror","-low","-walk")},
        **{f"missing-{k}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":k}) for k in ("bisha","face")},
        **{f"upper-bisha{suffix}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"bisha-up"+("" if suffix=="-mirror" else suffix),"BVN_TOUSHIROU_MIRROR":"1" if suffix=="-mirror" else "0"}) for suffix in ("","-mirror","-low","-walk")},
        **{f"missing-{k}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":k}) for k in ("upperBisha","upperFace")},
        "upper-bisha-direct": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"bisha-up-direct"}),
        "super-bisha-direct": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"bisha-super-direct"}),
        "super-bisha-mirror": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"bisha-super-direct","BVN_TOUSHIROU_MIRROR":"1"}),
        "super-bisha-far": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"bisha-super-far"}),
        "super-bisha-grant": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"bisha-super-grant"}),
        "super-bisha-low": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"bisha-super-low"}),
        **{f"missing-{k}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":k}) for k in ("superBisha","superFace")},
        **{f"guard-{r}":Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":f"guard-{r}"}) for r in ("block","rear","j","u","super","break","roof","floor")},
        "missing-guardFx":Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":"guardFx"}),
        **{f"opponent-{r}":Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":f"opponent-{r}"}) for r in ("block","rear","super")},
        "missing-opponentGuard":Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":"opponentGuard"}),
        "guard-clock": Case("stock-toushirou-guard-clock.browser.mjs"),
        "super-bisha-clock": Case("stock-toushirou-super-bisha-clock.browser.mjs"),
        "upper-bisha-clock": Case("stock-toushirou-neutral-bisha-clock.browser.mjs",{"BVN_TOUSHIROU_UPPER_CLOCK":"1"}),
        "neutral-bisha-clock": Case("stock-toushirou-neutral-bisha-clock.browser.mjs"),
        "throws-clock": Case("stock-toushirou-throws-clock.browser.mjs"),
        **{f"throw{k}{suffix}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":f"throw{k}","BVN_TOUSHIROU_MIRROR":"1" if suffix else "0"}) for k in (1,2) for suffix in ("","-mirror")},
        **{f"missing-{k}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":k}) for k in ("throws","catch")},
        "air-clock": Case("stock-toushirou-air-clock.browser.mjs"),
        "air-j": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"air-j"}),
        "air-air-j": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"air-air-j"}),
        "air-air-u": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"air-air-u"}),
        "motion-double": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"motion-double"}),
        "motion-roof": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"motion-roof"}),
        **{f"motion-hurt-{k}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":f"motion-hurt-{k}"}) for k in ("move","high","dash","air-u","landing")},
        **{f"ground-dash{suffix}": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"ground-dash"+("" if suffix=="-mirror" else suffix),"BVN_TOUSHIROU_MIRROR":"1" if suffix=="-mirror" else "0"}) for suffix in ("","-mirror","-walk","-j3","-neutral","-upper","-super","-late","-hurt")},
        "missing-groundDash":Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":"groundDash"}),
        "motion-air-dash": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"motion-air-dash"}),
        "missing-air-dash": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":"airDash"}),
        "motion-wu-air": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"motion-wu-air"}),
        "air-u": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"air-u"}),
        "air-cancel": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"air-cancel"}),
        "air-projectiles": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"air-projectiles"}),
        "air-projectiles-mid": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"air-projectiles-mid"}),
        "air-projectiles-close": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"air-projectiles-close"}),
        "air-j-mirror": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"air-j","BVN_TOUSHIROU_MIRROR":"1"}),
        "air-projectiles-mirror": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"air-projectiles","BVN_TOUSHIROU_MIRROR":"1"}),
        "missing-air": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":"air"}),
        "u-clock": Case("stock-toushirou-u-clock.browser.mjs"),
        "down-u-clock": Case("stock-toushirou-down-u-clock.browser.mjs"),
        "up-u-clock": Case("stock-toushirou-up-u-clock.browser.mjs"),
        "capture-boundary": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"capture-boundary"}),
        "walk-grants": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"walk-grants"}),
        "up-u": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"up-u"}),
        "up-u-mirror": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"up-u","BVN_TOUSHIROU_MIRROR":"1"}),
        "up-u-walk": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"up-u-walk"}),
        "missing-up-u": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":"upU"}),
        "down-u": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"down-u"}),
        "down-u-mirror": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"down-u","BVN_TOUSHIROU_MIRROR":"1"}),
        "missing-down-u": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":"downU"}),
        "neutral-u": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"neutral-u"}),
        "neutral-u-mirror": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"neutral-u","BVN_TOUSHIROU_MIRROR":"1"}),
        "neutral-u-steel": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_DIRECTION":"neutral-u-steel"}),
        "missing-neutral-u": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":"neutralU"}),
        "source-direction": Case("original-toushirou-direction.browser.mjs"),
        "direction-clock": Case("stock-toushirou-direction-clock.browser.mjs"),
        "chain-clock": Case("stock-toushirou-j23-clock.browser.mjs"),
        "chain": Case("stock-default-toushirou-chain.browser.mjs"),
        "chain-mirror": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_MIRROR":"1"}),
        "missing-chain": Case("stock-default-toushirou-chain.browser.mjs",{"BVN_TOUSHIROU_CHAIN_MISSING":"voice"}),
        "stock": Case("original-stock-toushirou.browser.mjs"),
        "dash": Case("original-toushirou-dash.browser.mjs"),
        "weighted": Case("stock-toushirou-weighted-body.browser.mjs")}, "BVN_TOUSHIROU_SHOT"),
    "yin": Suite({"source-chain": Case("original-yin-chain.browser.mjs"),"source-air":Case("original-yin-air.browser.mjs"),"air-clock":Case("stock-yin-air-clock.browser.mjs"),"air-dash-contact":Case("stock-yin-air-dash-contact.browser.mjs"),**{f"air-{k}":Case("stock-default-yin-air.browser.mjs",{"BVN_YIN_AIR_ROUTE":k}) for k in ("j-near","u-near","j-mirror","u-mirror","j-empty","u-empty","chain","landing","j-air-target","u-air-target","incoming","incoming-attack","incoming-dash","incoming-o","air-o-denied","dash-low-incoming","dash-early-floor","dash-early-i","dash-early-wi","dash-early-si","dash-left","dash-right","double-jump","roof-drop")},**{f"air-missing-{k}":Case("stock-default-yin-air.browser.mjs",{"BVN_YIN_AIR_MISSING":k}) for k in ("art","manifest","voice","floor","floorVoice","dashClip")},"o-contact":Case("stock-yin-o-contact.browser.mjs"),**{f"o-{k}":Case("stock-default-yin-o.browser.mjs",{"BVN_YIN_O_ROUTE":k}) for k in ("hurt","stand","guard","guard-held","attack-held","dash-held","dash-roof-held","low-qi")},"o-missing":Case("stock-default-yin-o.browser.mjs",{"BVN_YIN_O_MISSING":"art"}),"dash-contact":Case("stock-yin-dash-contact.browser.mjs"),**{f"dash-{k}":Case("stock-default-yin-dash.browser.mjs",{"BVN_YIN_DASH_ROUTE":k}) for k in ("motion","resource","roof","brake-hit","cancel-i","cancel-wi","cancel-si","grant-j4")},**{f"dash-missing-{k}":Case("stock-default-yin-dash.browser.mjs",{"BVN_YIN_DASH_MISSING":k}) for k in ("actor","shadow")},"guard-contact":Case("stock-yin-guard-contact.browser.mjs"),"opponent-guard-contact":Case("stock-yin-opponent-guard-contact.browser.mjs"),**{f"guard-{k}":Case("stock-default-yin-guard.browser.mjs",{"BVN_YIN_GUARD_ROUTE":k}) for k in ("opponent-j","opponent-rear","opponent-si")}, "guard-missing-opponent":Case("stock-default-yin-guard.browser.mjs",{"BVN_YIN_GUARD_MISSING":"opponent"}),**{f"guard-{k}":Case("stock-default-yin-guard.browser.mjs",{"BVN_YIN_GUARD_ROUTE":k}) for k in ("block","rear","break","grant-j","grant-u","grant-si","roof","floor-drop")},**{f"guard-missing-{k}":Case("stock-default-yin-guard.browser.mjs",{"BVN_YIN_GUARD_MISSING":k}) for k in ("art","voice")},"source-throws":Case("original-yin-throws.browser.mjs"),"source-neutral-bisha":Case("original-yin-bisha.browser.mjs"),"bisha-clock":Case("stock-yin-bisha-clock.browser.mjs"),"neutral-bisha":Case("stock-default-yin-neutral-bisha.browser.mjs"),"neutral-interrupt":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_I_INTERRUPT":"1"}),"neutral-low-qi":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_I_LOW":"1"}),**{f"neutral-grant-{k}":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_I_GRANT":k}) for k in ("chain","direction","walk")},**{f"neutral-missing-{k}":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_MISSING":k}) for k in ("manifest","atlas","face","voice")},"upper-bisha":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"upper"}),**{f"upper-missing-{k}":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"upper","BVN_YIN_BISHA_MISSING":k}) for k in ("manifest","atlas","voice")},**{f"upper-grant-{k}":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"upper","BVN_YIN_I_GRANT":k}) for k in ("chain","walk","denied-direction")},"upper-roof":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"upper","BVN_YIN_BISHA_ROOF":"1"}),"upper-mirror":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"upper","BVN_YIN_BISHA_MIRROR":"1"}),"upper-low-qi":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"upper","BVN_YIN_I_LOW":"1"}),"source-upper-bisha":Case("original-yin-bisha.browser.mjs",{"BVN_YIN_BISHA_SOURCE":"upper-bisha"}),"super-bisha":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"super"}),**{f"super-grant-{k}":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"super","BVN_YIN_I_GRANT":k}) for k in ("chain","denied-direction","denied-walk")},"super-mirror":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"super","BVN_YIN_BISHA_MIRROR":"1"}),"super-roof":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"super","BVN_YIN_BISHA_ROOF":"1"}),"super-low-qi":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"super","BVN_YIN_I_LOW":"1"}),**{f"super-missing-{k}":Case("stock-default-yin-neutral-bisha.browser.mjs",{"BVN_YIN_BISHA_KIND":"super","BVN_YIN_BISHA_MISSING":k}) for k in ("manifest","atlas","face","voice","flash")},"source-super-bisha":Case("original-yin-bisha.browser.mjs",{"BVN_YIN_BISHA_SOURCE":"super-bisha"}),"throws-clock":Case("stock-yin-throw-clock.browser.mjs"),"throws":Case("stock-default-yin-throws.browser.mjs"),"throws-mirror":Case("stock-default-yin-throws.browser.mjs",{"BVN_YIN_MIRROR":"1"}),"throws-contact":Case("stock-yin-throws-contact.browser.mjs"),**{f"throws-missing-{k}":Case("stock-default-yin-throws.browser.mjs",{"BVN_YIN_THROW_MISSING":k}) for k in ("manifest","atlas","catchfx")},"source-direction-j": Case("original-yin-direction.browser.mjs"),"source-direction-u": Case("original-yin-direction.browser.mjs",{"BVN_YIN_SOURCE_DIRECTION":"direction-u"}),"chain-clock": Case("stock-yin-chain-clock.browser.mjs"),"direction-clock":Case("stock-yin-direction-clock.browser.mjs"),"direction-contact":Case("stock-yin-direction-contact.browser.mjs"),"derivations-j":Case("stock-default-yin-derivations.browser.mjs",{"BVN_YIN_DERIVATION":"j"}),"derivations-u":Case("stock-default-yin-derivations.browser.mjs"),"derivations-walk":Case("stock-default-yin-derivations.browser.mjs",{"BVN_YIN_DERIVATION":"walk"}),"derivations-alt-near":Case("stock-default-yin-derivations.browser.mjs",{"BVN_YIN_DERIVATION":"alt-near"}),"chain-mirror":Case("stock-default-yin-chain.browser.mjs",{"BVN_YIN_MIRROR":"1"}),**{f"mirror-{k}":Case("stock-default-yin-direction.browser.mjs",{"BVN_YIN_DIRECTION":k,"BVN_YIN_MIRROR":"1"}) for k in ("down-j","u","down-u","up-u")},**{f"direction-{k}":Case("stock-default-yin-direction.browser.mjs",{"BVN_YIN_DIRECTION":k}) for k in ("down-j","up-j","u","down-u","up-u")},**{f"direction-missing-{k}":Case("stock-default-yin-direction.browser.mjs",{"BVN_YIN_DIRECTION_MISSING":k}) for k in ("manifest","atlas","voice","magic")},"chain": Case("stock-default-yin-chain.browser.mjs"),"chain-contact": Case("stock-yin-chain-contact.browser.mjs"),**{f"missing-{k}":Case("stock-default-yin-chain.browser.mjs",{"BVN_YIN_CHAIN_MISSING":k}) for k in ("manifest","atlas","voice")},"stock": Case("original-stock-yin.browser.mjs")}, "BVN_YIN_SHOT"),
    "ikkaku": Suite({
        "chain": Case(IKKAKU_ENTRY),
        **{key: Case(IKKAKU_ENTRY, {"BVN_IKKAKU_PROOF": key}) for key in ("direction", "steel", "grants", "roof-grant", "air", "air-boundaries", "air-roof-loop", "air-dash", "throws", "ground-bisha", "ground-bisha-low-qi", "upper-bisha", "upper-bisha-roof", "super-bisha", "super-bisha-low-qi", "guard", "bisha-grants", "energy-burst", "burst-contact", "ground-dash", "ground-dash-resource", "ground-guard-break", "guard-roof", "guard-hit-o", "dash-brake", "burst-overdraw")},
        **{f"missing-{key}": Case(IKKAKU_ENTRY, {"BVN_IKKAKU_CHAIN_MISSING": key})
           for key in ("manifest", "atlas", "voice", "jManifest", "jAtlas", "jVoice", "uManifest", "uAtlas", "uVoice", "airManifest", "airAtlas", "airVoice", "throwManifest", "throwAtlas", "bishaManifest", "bishaAtlas", "bishaFace", "bishaVoice", "upperAtlas", "upperVoice", "superAtlas", "superVoice2", "guardFx", "burstFx")},
        **{key: Case(f"stock-ikkaku-{key}.browser.mjs")
           for key in ("direction-contact", "direction-clock", "chain-contact", "air-clock", "air-contact", "air-dash-contact", "throws-clock", "ground-bisha-clock", "upper-bisha-clock", "super-bisha-clock")},
        **{f"source-{key}": Case(f"original-ikkaku-{key}.browser.mjs")
           for key in ("chain", "direction-j", "direction-u", "air", "throws", "ground-bisha", "upper-bisha", "super-bisha")},
    }, "BVN_IKKAKU_SHOT"),
    "didala": Suite({
        "guard-opponent-contact": Case("stock-didala-opponent-guard-contact.browser.mjs"),
        **{key: Case(DIDALA_ENTRY, {"BVN_DIDALA_GROUND_ROUTE": key},
                     key in {"touch", "throws", "throws-keyboard", "guard", "bisha"}) for key in DIDALA_ROUTES},
        **{key: Case(DIDALA_ENTRY, {"BVN_DIDALA_GROUND_MISSING": path}) for key, path in DIDALA_MISSING.items()},
    }, "BVN_DIDALA_SHOT", "*didala*.browser.mjs"),
    "karin": Suite({
        **{key: Case(f"stock-default-karin-{key}.browser.mjs")
           for key in ("chain", "directions", "projectiles", "mirror", "grants")},
        "throws": Case("stock-default-karin-throws.browser.mjs"),
        "neutral-bisha": Case("stock-default-karin-neutral-bisha.browser.mjs"),
        "neutral-low-qi": Case("stock-default-karin-neutral-low-qi.browser.mjs"),
        "defense": Case("stock-default-karin-defense.browser.mjs"),
        **{f"defense-{key}": Case("stock-default-karin-defense.browser.mjs", {"BVN_KARIN_DEFENSE_VARIANT": key}) for key in ("rear", "roof", "break")},
        "missing-defense": Case("stock-default-karin-defense.browser.mjs", {"BVN_KARIN_GUARD_MISSING": "guard/naruto-guard-contact.wav"}),
        "super-bisha": Case("stock-default-karin-super-bisha.browser.mjs"),
        "super-whiff": Case("stock-default-karin-super-bisha.browser.mjs", {"BVN_KARIN_SUPER_WHIFF": "1"}),
        "super-reverse": Case("stock-default-karin-super-bisha.browser.mjs", {"BVN_KARIN_SUPER_REVERSE": "1"}),
        "missing-super-bisha": Case("stock-default-karin-super-bisha.browser.mjs", {"BVN_KARIN_SUPER_MISSING": "stock-karin-super-bisha/sound-376.wav"}),
        "upper-bisha": Case("stock-default-karin-upper-bisha.browser.mjs"),
        "upper-defense-release": Case("stock-default-karin-upper-defense-release.browser.mjs"),
        "upper-grant-j": Case("stock-default-karin-upper-bisha.browser.mjs", {"BVN_KARIN_UPPER_GRANT": "j"}),
        "missing-upper-bisha": Case("stock-default-karin-upper-bisha.browser.mjs", {"BVN_KARIN_UPPER_MISSING": "stock-karin-upper-bisha/sound-234.wav"}),
        "missing-neutral-bisha": Case("stock-default-karin-neutral-bisha.browser.mjs", {"BVN_KARIN_NEUTRAL_MISSING": "stock-karin-neutral-bisha/sound-214.wav"}),

        "missing-throw": Case("stock-default-karin-throws.browser.mjs", {"BVN_KARIN_THROW_MISSING": "stock-karin-throws/sound-133.wav"}),
        "replacement": Case("stock-default-karin-replacement.browser.mjs"),
        **{f"replacement-{key}": Case("stock-default-karin-replacement.browser.mjs", {"BVN_KARIN_REPLACEMENT_VARIANT": key}) for key in ("reverse", "energy", "qi", "assist", "held")},
        "missing-replacement": Case("stock-default-karin-replacement.browser.mjs", {"BVN_KARIN_REPLACEMENT_MISSING": "stock-naruto-replacement/snd_fz.wav"}),
        **{f"bisha-grants-{key}": Case("stock-default-karin-bisha-grants.browser.mjs", {"BVN_KARIN_BISHA_GRANT_GROUP": key})
           for key in ("chain-a", "chain-b", "direction", "heal", "walk")},
        "dash-bisha": Case("stock-default-karin-dash-bisha.browser.mjs"),
        "dash-bisha-energy": Case("stock-default-karin-dash-bisha.browser.mjs", {"BVN_KARIN_DASH_ENERGY_ONLY": "1"}),
        "dash": Case("original-karin-dash.browser.mjs"),
        "stock": Case("original-stock-karin.browser.mjs"),
        "projectile-clock": Case("stock-karin-projectile-clock.browser.mjs"),
        "air-clock": Case("stock-karin-air-clock.browser.mjs"),
        **{f"air-live-{key}": Case("stock-default-karin-air.browser.mjs", {"BVN_KARIN_AIR_GROUP": key})
           for key in ("j", "u", "cancel", "j-whiff", "u-whiff")},
        "missing-air": Case("stock-default-karin-air.browser.mjs", {"BVN_KARIN_AIR_MISSING": "stock-karin-air/sound-58.wav"}),
        **{f"landing-{key}": Case("stock-default-karin-landing.browser.mjs", {"BVN_KARIN_LANDING_GROUP": key}) for key in ("double", "air-end", "roof")},
        **{f"air-dash-{key}": Case("stock-default-karin-air-dash.browser.mjs", {"BVN_KARIN_AIR_DASH_GROUP": key}) for key in ("left", "right", "low")},
        "missing-air-dash": Case("stock-default-karin-air-dash.browser.mjs", {"BVN_KARIN_AIR_DASH_MISSING": "stock-air-dash-fx/air.png"}),
        **{f"air-hurt-{key}": Case("stock-default-karin-air-hurt.browser.mjs", {"BVN_KARIN_AIR_HURT_GROUP": key}) for key in ("move", "dash", "air-u", "landing", "high")},
    }, "BVN_KARIN_SHOT"),
}


def cases(character: str, tests: Path) -> dict[str, Case]:
    suite = SUITES[character]
    result = dict(suite.cases)
    if suite.discover_glob:
        configured = {case.script for case in result.values()}
        for file in sorted(tests.glob(suite.discover_glob)):
            if file.name not in configured:
                result[file.name.removesuffix(".browser.mjs")] = Case(file.name)
    for spec in result.values():
        if not (tests / spec.script).is_file():
            raise ValueError(f"找不到已登记的浏览器脚本: {spec.script}")
    return result


def select(choice: str, available: dict[str, Case]) -> list[str]:
    names = list(available) if choice == "all" else list(dict.fromkeys(k.strip() for k in choice.split(",")))
    unknown = set(names) - available.keys()
    if unknown or not names:
        raise ValueError(f"未知场景 {sorted(unknown)}，使用 CASE=list 查看")
    return names
