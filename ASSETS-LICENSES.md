# 자료 출처와 라이선스

앱에 들어가는 외부 자료의 출처를 적는다. 새 자료를 넣을 때마다 여기에 한 줄씩 추가한다.
라이선스 원문은 `public/licenses/`에 있고, 앱과 함께 배포된다.

## 그림

| 자료 | 위치 | 출처 | 라이선스 | 받은 날 |
|---|---|---|---|---|
| 낱말·아이템·아이콘 그림 347장 (과일, 동물, 간식, 꾸미기 장식, 스티커, 방 물건, 놀이 아이콘 등) | `assets/img/words/*.svg` (앱에는 `packs/words.json` 묶음으로) | Microsoft Fluent Emoji, "Color" 스타일 — https://github.com/microsoft/fluentui-emoji (커밋 1ffb34c) | MIT (`public/licenses/fluentui-emoji-MIT.txt`) | 2026-12-18, 2026-12-24 |
| 글자마다의 기억 그림 76장(기린 모양 ㄱ, 뱀 모양 S 등) | `src/content/hooks.ts` | 이 앱을 위해 새로 그린 SVG | 이 저장소 | 2026-12-26 |
| 캐릭터 12종과 직접 그린 장식(티아라, 날개, 망토 등), 숫자 놀이 그림(물고기, 조개, 악어, 기차, 보물 상자, 자물쇠) | `src/characters/`, `src/games/` | 이 앱을 위해 새로 그린 SVG (인어·유니콘·눈꽃 요정은 v1에서 옮겨 다듬음) | 이 저장소 | 2026-12-18 |
| 친구 마을 물건(가구, 그네, 연못, 버섯 집, 열기구 등), 놀이 기구 장면, 벽지·바닥 무늬 | `src/village/` | 이 앱을 위해 새로 그린 SVG·CSS | 이 저장소 | 2026-12-24 |
| 색칠 공부 그림 122장(유니콘·인어·요정과 공주·동물·탈것 48장과, 무지개·동물·바다 친구·먹을 것·탈것·꽃과 나무·여러 가지·인어 59장은 2026-12-25에 추가. 모두 새로 디자인), 동물 농장 장면(알·둥지·풀밭), 음악실 악기, 획순 데이터(숫자·자모·알파벳) | `src/village/art-pages.ts`·`art-pages-*.ts`, `Farm.tsx`, `Music.tsx`, `src/play/writing/strokes.ts` | 이 앱을 위해 새로 그린 SVG·데이터 | 이 저장소 | 2026-12-24 |
| 앱 아이콘 | `public/icons/` | 이 앱을 위해 새로 그린 SVG | 이 저장소 | 2026-12-18 |

- 받는 목록: `src/content/pictures.json`, 받는 스크립트: `npm run assets:images`
- 그림 id와 Fluent Emoji 이름이 다른 것: `fishbowl`(어항) = Tropical fish, `gem`(진주) = Gem stone, `earmuffs`(귀마개) = Headphone

## 사진 (낱말 배우기)

| 자료 | 위치 | 출처 | 라이선스 | 받은 날 |
|---|---|---|---|---|
| 낱말 실물 사진 90장 (과일, 동물, 음식, 물건) | `assets/img/photos/*.jpg` (앱에는 `packs/photos.bin` 묶음으로, 3.4MB) | 위키미디어 공용(Wikimedia Commons) | CC0 14장 · 퍼블릭 도메인 32장 · CC BY 44장 (CC BY-SA·비영리·변경 금지 없음) | 2026-12-18 |

- 목록과 출처: `src/content/photos.json`, 받는 스크립트: `python scripts/fetch-photos.py` (자른 범위도 기록돼 있어 똑같이 다시 만든다)
- CC BY 출처 표시: `public/licenses/photos-credits.txt` (앱과 함께 배포). 모든 사진은 크기를 줄였고 일부는 가장자리를 잘랐다.
- 뺀 것: 자동차(회사 마크·번호판이 보임), 해(우주에서 찍은 태양 사진이라 아이가 알아보기 어려움) → 그림으로 보여 줌

<details><summary>사진별 출처 (90장)</summary>

| 낱말 | 찍은 사람 | 라이선스 | 원본 |
|---|---|---|---|
| apple | Evan-Amos | CC0 | [Honeycrisp-Apple.jpg](https://commons.wikimedia.org/wiki/File:Honeycrisp-Apple.jpg) |
| banana | Yngvar Johnsen from Oslo, Norway | CC BY 2.0 | [Banana II (3337144069).jpg](https://commons.wikimedia.org/wiki/File:Banana_II_(3337144069).jpg) |
| grapes | Takkk at Hungarian Wikipedia | Public domain | [Hungarian red grape Isabelle.jpg](https://commons.wikimedia.org/wiki/File:Hungarian_red_grape_Isabelle.jpg) |
| orange | Carl Davies, CSIRO | CC BY 3.0 | [CSIRO ScienceImage 7945 Merbeingold Mandarins.jpg](https://commons.wikimedia.org/wiki/File:CSIRO_ScienceImage_7945_Merbeingold_Mandarins.jpg) |
| strawberry | Robert Owen-Wahl (Meditations) | CC0 | [Strawberries-1239306.jpg](https://commons.wikimedia.org/wiki/File:Strawberries-1239306.jpg) |
| watermelon | Steve Evans | CC BY 2.0 | [Watermelons.jpg](https://commons.wikimedia.org/wiki/File:Watermelons.jpg) |
| kiwi | rajucreddy | CC0 | [Kiwi Kaleidoscope Nature's Circular Elegance by Raju C Reddy.jpg](https://commons.wikimedia.org/wiki/File:Kiwi_Kaleidoscope_Nature's_Circular_Elegance_by_Raju_C_Reddy.jpg) |
| peach | liz west | CC BY 2.0 | [Peach close-up1.jpg](https://commons.wikimedia.org/wiki/File:Peach_close-up1.jpg) |
| pear | Keith Weller | Public domain | [Pears.jpg](https://commons.wikimedia.org/wiki/File:Pears.jpg) |
| cherry | spurekar | CC BY 2.0 | [Cherry season (48216568227).jpg](https://commons.wikimedia.org/wiki/File:Cherry_season_(48216568227).jpg) |
| lemon | Evan-Amos | CC0 | [Whole-Lemon.jpg](https://commons.wikimedia.org/wiki/File:Whole-Lemon.jpg) |
| pineapple | claralieu | CC BY 2.0 | [Fruit Reference -4.jpg](https://commons.wikimedia.org/wiki/File:Fruit_Reference_-4.jpg) |
| melon | Renee Comet (Photographer) | Public domain | [Cantaloupe.jpg](https://commons.wikimedia.org/wiki/File:Cantaloupe.jpg) |
| mango | Yug | Public domain | [Mangoes-left.jpg](https://commons.wikimedia.org/wiki/File:Mangoes-left.jpg) |
| blueberry | Evan-Amos | CC0 | [Blueberries-In-Pack.jpg](https://commons.wikimedia.org/wiki/File:Blueberries-In-Pack.jpg) |
| coconut | Robert Wetzlmayr | Public domain | [Kokosnuss-Coconut.jpg](https://commons.wikimedia.org/wiki/File:Kokosnuss-Coconut.jpg) |
| tomato | xlibber | CC BY 2.0 | [Tomato (3667951881).jpg](https://commons.wikimedia.org/wiki/File:Tomato_(3667951881).jpg) |
| cat | Jorge Barrios | Public domain | [Cat Eyes.jpg](https://commons.wikimedia.org/wiki/File:Cat_Eyes.jpg) |
| dog | Willybu | CC BY 2.5 | [Goldensondika.jpg](https://commons.wikimedia.org/wiki/File:Goldensondika.jpg) |
| lion | Kevin Pluck | CC BY 2.0 | [Lion waiting in Namibia.jpg](https://commons.wikimedia.org/wiki/File:Lion_waiting_in_Namibia.jpg) |
| pig | Steven Lek | Public domain | [Pig 8907.JPG](https://commons.wikimedia.org/wiki/File:Pig_8907.JPG) |
| rabbit | JM Ligero Loarte | CC BY 3.0 | [Oryctolagus cuniculus Rcdo.jpg](https://commons.wikimedia.org/wiki/File:Oryctolagus_cuniculus_Rcdo.jpg) |
| bear | Marco Tersigni | CC BY 2.0 | [Orso bruno marsicano.jpg](https://commons.wikimedia.org/wiki/File:Orso_bruno_marsicano.jpg) |
| duck | Acarpentier | CC BY 3.0 | [Male mallard duck 2.jpg](https://commons.wikimedia.org/wiki/File:Male_mallard_duck_2.jpg) |
| elephant | U.S. Fish and Wildlife Service Headquarters | Public domain | [African elephant, Dzanga Sangha, Central African Republic (18322370163).jpg](https://commons.wikimedia.org/wiki/File:African_elephant,_Dzanga_Sangha,_Central_African_Republic_(18322370163).jpg) |
| monkey | Greenshed | Public domain | [Young Barbary Ape sitting on Plant Pot.jpg](https://commons.wikimedia.org/wiki/File:Young_Barbary_Ape_sitting_on_Plant_Pot.jpg) |
| cow | Keith Weller/USDA | Public domain | [Cow female black white.jpg](https://commons.wikimedia.org/wiki/File:Cow_female_black_white.jpg) |
| horse | Rob Mitchell | CC0 | [Horses (20147143552).jpg](https://commons.wikimedia.org/wiki/File:Horses_(20147143552).jpg) |
| tiger | Hollingsworth, John and Karen, retouched by Zwoenitzer | Public domain | [Panthera tigris tigris.jpg](https://commons.wikimedia.org/wiki/File:Panthera_tigris_tigris.jpg) |
| zebra | Gusjer, Madrid | CC BY 2.0 | [Common zebra 1.jpg](https://commons.wikimedia.org/wiki/File:Common_zebra_1.jpg) |
| giraffe | Richard Mortel from Riyadh, Saudi Arabia | CC BY 2.0 | [Giraffe in Selous Game Reserve (9) (29049301195), crop.jpg](https://commons.wikimedia.org/wiki/File:Giraffe_in_Selous_Game_Reserve_(9)_(29049301195),_crop.jpg) |
| panda | Sheilalau at English Wikipedia | Public domain | [Panda Cub from Wolong, Sichuan, China.JPG](https://commons.wikimedia.org/wiki/File:Panda_Cub_from_Wolong,_Sichuan,_China.JPG) |
| koala | Bernard Spragg. NZ from Christchurch, New Zealand | CC0 | [Koala.Birdland Animal Park Batemans Bay NSW. (21197082092).jpg](https://commons.wikimedia.org/wiki/File:Koala.Birdland_Animal_Park_Batemans_Bay_NSW._(21197082092).jpg) |
| sheep | User:Robek | CC BY 2.5 | [3 little lambs.jpg](https://commons.wikimedia.org/wiki/File:3_little_lambs.jpg) |
| mouse | U.S. Fish and Wildlife Service | Public domain | [Zapus hudsonius.jpg](https://commons.wikimedia.org/wiki/File:Zapus_hudsonius.jpg) |
| fox | Malene Thyssen | CC BY 2.5 | [Rød ræv (Vulpes vulpes).jpg](https://commons.wikimedia.org/wiki/File:R%C3%B8d_r%C3%A6v_(Vulpes_vulpes).jpg) |
| frog | LiquidGhoul | Public domain | [Australia green tree frog (Litoria caerulea) crop.jpg](https://commons.wikimedia.org/wiki/File:Australia_green_tree_frog_(Litoria_caerulea)_crop.jpg) |
| owl | ullihaessler | CC0 | [Cross-eyed owl.jpg](https://commons.wikimedia.org/wiki/File:Cross-eyed_owl.jpg) |
| penguin | Ian Duffy from UK | CC BY 2.0 | [Aptenodytes forsteri -Snow Hill Island, Antarctica -adults and juvenile-8.jpg](https://commons.wikimedia.org/wiki/File:Aptenodytes_forsteri_-Snow_Hill_Island,_Antarctica_-adults_and_juvenile-8.jpg) |
| chick | Otwarte Klatki | CC BY 2.0 | [Fot. Andrew Skowron (46424826284).jpg](https://commons.wikimedia.org/wiki/File:Fot._Andrew_Skowron_(46424826284).jpg) |
| snake | Ethan Porcaro | CC0 | [CornSnake.jpg](https://commons.wikimedia.org/wiki/File:CornSnake.jpg) |
| kangaroo | Rileypie | Public domain | [RedRoo.JPG](https://commons.wikimedia.org/wiki/File:RedRoo.JPG) |
| deer | USDA photo by Scott Bauer | Public domain | [White-tailed deer.jpg](https://commons.wikimedia.org/wiki/File:White-tailed_deer.jpg) |
| hedgehog | Charlie From Bristol | CC BY 2.0 | [Approaching Hedgehog.jpg](https://commons.wikimedia.org/wiki/File:Approaching_Hedgehog.jpg) |
| flamingo | Paul Asman and Jill Lenoble | CC BY 2.0 | [Phoenicopterus ruber Bonaire 1.jpg](https://commons.wikimedia.org/wiki/File:Phoenicopterus_ruber_Bonaire_1.jpg) |
| parrot | Michael Gwyther-Jones | CC BY 2.0 | [Ara ararauna -Singapore BirdPark-6.jpg](https://commons.wikimedia.org/wiki/File:Ara_ararauna_-Singapore_BirdPark-6.jpg) |
| snail | macrophile on Flickr | CC BY 2.0 | [Common snail.jpg](https://commons.wikimedia.org/wiki/File:Common_snail.jpg) |
| bee | John Severns (Severnjc) | Public domain | [European honey bee extracts nectar.jpg](https://commons.wikimedia.org/wiki/File:European_honey_bee_extracts_nectar.jpg) |
| ant | Samantha Henneke from Seagrove, North Carolina, USA | CC BY 2.0 | [Red Ant - March 2025.jpg](https://commons.wikimedia.org/wiki/File:Red_Ant_-_March_2025.jpg) |
| butterfly | Richiebits | Public domain | [BBGMonarchButterflyWings.jpg](https://commons.wikimedia.org/wiki/File:BBGMonarchButterflyWings.jpg) |
| ladybug | Jon Sullivan (PD-PDphoto.org) | Public domain | [Ladybird.jpg](https://commons.wikimedia.org/wiki/File:Ladybird.jpg) |
| hippo | Gusjer | CC BY 2.0 | [Hippo at dawn.jpg](https://commons.wikimedia.org/wiki/File:Hippo_at_dawn.jpg) |
| chipmunk | gillesgonthier | CC BY 2.0 | [Tamia rayé.jpg](https://commons.wikimedia.org/wiki/File:Tamia_ray%C3%A9.jpg) |
| fish | Jenny (JennyHuang) from Taipei | CC BY 2.0 | [Premnas biaculeatus juvenile.jpg](https://commons.wikimedia.org/wiki/File:Premnas_biaculeatus_juvenile.jpg) |
| whale | Whit Welles Wwelles14 | CC BY 3.0 | [Humpback stellwagen edit.jpg](https://commons.wikimedia.org/wiki/File:Humpback_stellwagen_edit.jpg) |
| dolphin | NASA | Public domain | [Tursiops truncatus 01-cropped.jpg](https://commons.wikimedia.org/wiki/File:Tursiops_truncatus_01-cropped.jpg) |
| octopus | Albert Kok at Dutch Wikipedia (Original text: Albert Kok) | Public domain | [Octopus vulgaris 2.jpg](https://commons.wikimedia.org/wiki/File:Octopus_vulgaris_2.jpg) |
| crab | Dexxfire | CC BY 3.0 | [Halloween crab.jpg](https://commons.wikimedia.org/wiki/File:Halloween_crab.jpg) |
| turtle | Vogel, David | Public domain | [Green-sea-turtle.jpg](https://commons.wikimedia.org/wiki/File:Green-sea-turtle.jpg) |
| shark | NOAA Photo Library | CC BY 2.0 | [Corl0207 (28225976491).jpg](https://commons.wikimedia.org/wiki/File:Corl0207_(28225976491).jpg) |
| seal | LufkinF | CC0 | [Harbor seal in Holyoke, MA. Connecticut River. 01.jpg](https://commons.wikimedia.org/wiki/File:Harbor_seal_in_Holyoke,_MA._Connecticut_River._01.jpg) |
| jellyfish | Photo taken by user de:Benutzer:BS Thurner Hof | Public domain | [Qualle Ohrenqualle 2006-01-01 215.jpg](https://commons.wikimedia.org/wiki/File:Qualle_Ohrenqualle_2006-01-01_215.jpg) |
| cake | Brassluff | CC0 | [Strawberry and Vanilla Cake with Baked Hearts on display At BonBons Bakery of Southland.jpg](https://commons.wikimedia.org/wiki/File:Strawberry_and_Vanilla_Cake_with_Baked_Hearts_on_display_At_BonBons_Bakery_of_Southland.jpg) |
| cookie | Evan-Amos | Public domain | [Choc-Chip-Cookie.jpg](https://commons.wikimedia.org/wiki/File:Choc-Chip-Cookie.jpg) |
| milk | NIAID | CC BY 2.0 | [Glass of Milk (33657535532).jpg](https://commons.wikimedia.org/wiki/File:Glass_of_Milk_(33657535532).jpg) |
| egg | Evan-Amos | Public domain | [6-Pack-Chicken-Eggs.jpg](https://commons.wikimedia.org/wiki/File:6-Pack-Chicken-Eggs.jpg) |
| bread | DryPot | CC BY 2.5 | [Japanese Rice Bread.JPG](https://commons.wikimedia.org/wiki/File:Japanese_Rice_Bread.JPG) |
| pizza | Bex Walton from London, England | CC BY 2.0 | [Neapolitan pizza at Trappica (48701940197).jpg](https://commons.wikimedia.org/wiki/File:Neapolitan_pizza_at_Trappica_(48701940197).jpg) |
| icecream | Acidburn24m at English Wikipedia | Public domain | [Soft Ice cream.jpg](https://commons.wikimedia.org/wiki/File:Soft_Ice_cream.jpg) |
| candy | Evan-Amos | CC0 | [Lollipop-Rainbox-Swirl.jpg](https://commons.wikimedia.org/wiki/File:Lollipop-Rainbox-Swirl.jpg) |
| juice | Agricultural Research Service | Public domain | [Orange juice 1.jpg](https://commons.wikimedia.org/wiki/File:Orange_juice_1.jpg) |
| cupcake | Katjaskupcakes katja Seaton | CC BY 3.0 | [Cheshire cupcakes.jpg](https://commons.wikimedia.org/wiki/File:Cheshire_cupcakes.jpg) |
| doughnut | Ryan A. Monson | CC BY 2.0 | [Christmas doughnut (15456531431).jpg](https://commons.wikimedia.org/wiki/File:Christmas_doughnut_(15456531431).jpg) |
| cheese | Renee Comet (Photographer) | Public domain | [Cheese.jpg](https://commons.wikimedia.org/wiki/File:Cheese.jpg) |
| ramen | ウィキ太郎 (Wiki Taro) | Public domain | [GOMOKU SOBA 五目そば.jpg](https://commons.wikimedia.org/wiki/File:GOMOKU_SOBA_%E4%BA%94%E7%9B%AE%E3%81%9D%E3%81%B0.jpg) |
| cucumber | WiseMan42 | CC0 | [Cucumber from Denmark.jpg](https://commons.wikimedia.org/wiki/File:Cucumber_from_Denmark.jpg) |
| bus | William J. Grimes, aka User:William Grimes | Public domain | [HCS bus49.JPG](https://commons.wikimedia.org/wiki/File:HCS_bus49.JPG) |
| train | Peter Trimming from Croydon, England | CC BY 2.0 | ['Flying Scotsman' (40944346730).jpg](https://commons.wikimedia.org/wiki/File:'Flying_Scotsman'_(40944346730).jpg) |
| ball | Tim Reckmann from Hamm, Deutschland | CC BY 2.0 | [Fußball auf Rasen (40259829870).jpg](https://commons.wikimedia.org/wiki/File:Fu%C3%9Fball_auf_Rasen_(40259829870).jpg) |
| moon | NASA/GSFC/Arizona State University | Public domain | [Moon nearside LRO.jpg](https://commons.wikimedia.org/wiki/File:Moon_nearside_LRO.jpg) |
| flower | Erik Drost | CC BY 2.0 | [Baldwin Wallace University (17489600272).jpg](https://commons.wikimedia.org/wiki/File:Baldwin_Wallace_University_(17489600272).jpg) |
| tree | Lieven Van De Weghe | CC BY 4.0 | ['Ommelozen boom'.jpg](https://commons.wikimedia.org/wiki/File:'Ommelozen_boom'.jpg) |
| house | Infrogmation of New Orleans | CC BY 3.0 | [AdamsCarrolltonOrangeYouHappyHouse.JPG](https://commons.wikimedia.org/wiki/File:AdamsCarrolltonOrangeYouHappyHouse.JPG) |
| umbrella | TLV and more from Tel Aviv, Israel | CC BY 2.0 | [Shirakwa Go, Japan. (41769118075).jpg](https://commons.wikimedia.org/wiki/File:Shirakwa_Go,_Japan._(41769118075).jpg) |
| balloon | Crystal | CC BY 2.0 | [Balloons in the sky.jpg](https://commons.wikimedia.org/wiki/File:Balloons_in_the_sky.jpg) |
| rainbow | Alexis Dworsky | CC BY 2.0 de | [Regenbogen über dem Lipno-Stausee.JPG](https://commons.wikimedia.org/wiki/File:Regenbogen_%C3%BCber_dem_Lipno-Stausee.JPG) |
| kite | Edgar Torres | CC BY 3.0 | [Flying dragon at Old San Juan - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Flying_dragon_at_Old_San_Juan_-_panoramio.jpg) |
| baseball | JHil Media Design | CC BY 2.0 | [Ball (6071275468).jpg](https://commons.wikimedia.org/wiki/File:Ball_(6071275468).jpg) |
| yoyo | Evan-Amos | Public domain | [Yo-Yo-Plastic-Toy-Green.jpg](https://commons.wikimedia.org/wiki/File:Yo-Yo-Plastic-Toy-Green.jpg) |
| fishbowl | kazuend kazuend | CC0 | [Kazuend 2015-07-14 (Unsplash AFp6M-Cj0Kk).jpg](https://commons.wikimedia.org/wiki/File:Kazuend_2015-07-14_(Unsplash_AFp6M-Cj0Kk).jpg) |

</details>

## 글꼴

| 글꼴 | 파일 | 출처 | 라이선스 | 받은 날 |
|---|---|---|---|---|
| Jua | `public/fonts/jua.woff2` (영문·숫자 + 한글 2,350자로 줄임) | https://github.com/google/fonts/tree/main/ofl/jua | SIL OFL 1.1 (`public/licenses/jua-OFL.txt`) | 2026-12-18 |
| Noto Sans KR 500 | `public/fonts/noto-kr-500.woff2` (한글 11,172자로 줄임) | https://github.com/google/fonts/tree/main/ofl/notosanskr | SIL OFL 1.1 (`public/licenses/noto-sans-kr-OFL.txt`) | 2026-12-18 |
| Gaegu Bold | `public/fonts/gaegu-digits.woff2` (숫자 0~9만) | https://github.com/google/fonts/tree/main/ofl/gaegu | SIL OFL 1.1 (`public/licenses/gaegu-OFL.txt`) | 2026-12-18 |

- 만드는 스크립트: `npm run assets:fonts` (`scripts/build-fonts.py`)

## 소리

| 자료 | 위치 | 만든 방법 | 비고 |
|---|---|---|---|
| 읽어 주는 목소리 3,368개 | `assets/audio/*.mp3` (앱에는 `packs/audio-*.bin` 묶음으로) | Supertonic 3(https://huggingface.co/Supertone/supertonic-3, 2026-12-25 받음)의 기본 목소리 F2로 이 PC에서 생성 (`npm run assets:audio`), 소리 크기 통일 | 모델은 OpenRAIL-M(만든 소리의 권리는 주장하지 않음, AI가 만들었다고 밝혀야 함 → 부모 설정에 안내), 코드는 MIT. 모델 파일은 앱·저장소에 넣지 않는다. |
| 효과음 | 코드 (`src/core/audio.ts`) | Web Audio로 직접 만든 소리 | 외부 파일 없음 |
| 놀이공원 "꺄아~!" 소리 3개 | `public/sfx/squeal-*.wav` | Supertonic 3의 기본 목소리 F4로 이 PC에서 생성 (`uv run scripts/make-squeal.py`, 2026-12-26). AI가 만든 소리 | 읽어 주는 목소리와 같음 (OpenRAIL-M) |

## 음악 (음악실)

노래 7곡은 모두 저작권이 끝난 전래·고전 가락을 계이름으로 직접 옮겼고(녹음 파일 없음, 앱이 소리를 만들어 냄), 목록은 `src/village/music-data.ts`에 있다: 작은 별(Twinkle Twinkle Little Star, 18세기 프랑스 민요), 비행기(Mary Had a Little Lamb, 1830년대), 나비야(Hänschen klein, 독일 민요), 런던 다리(London Bridge, 영국 전래 동요), 딩 댕 동(Frère Jacques, 프랑스 전래 동요), 징글 벨(Jingle Bells, 1857), 기쁨의 노래(베토벤 9번 교향곡 '환희의 송가', 1824).
