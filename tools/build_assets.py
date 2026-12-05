# Builds assets/ for 江湖路 Jianghu Roads from the open-licence packs shipped with Moonshadow Castle II and Sword Qi.
# Only copies / crops / cuts (no art is redrawn here); see CREDITS.md for every source.
#   python tools/build_assets.py            (images)
#   python tools/build_assets.py --music    (also re-cuts the music with ffmpeg)
import os, sys, shutil, subprocess
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MSC = 'C:/MoonshadowCastle2/assets'
ART = MSC + '/art'
SQ = 'C:/SwordQi/assets'
OUT = ROOT + '/assets'

def cp(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(src, dst)

def crop(src, box, dst):
    im = Image.open(src).convert('RGBA').crop(box)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, optimize=True)

S = OUT + '/sprites/'
E = OUT + '/env/'
# ---- sprites
cp(SQ + '/sprites/hero.png', S + 'hero.png')                 # the gothic hero sheet (as built by Moonshadow Castle II)
cp(SQ + '/sprites/hero_shoulder.png', S + 'hero_shoulder.png')  # its idle frames without the low sword (Sword Qi)
cp(MSC + '/sprites/wolf.png', S + 'wolf.png')                 # gothicvania-patreon wolf
cp(MSC + '/sprites/hellhound.png', S + 'hound.png')           # gothicvania-patreon hell hound (recoloured to a wild dog in the page)
for n in ['bearded', 'hat-man', 'oldman', 'woman']:
    cp(ART + '/gothicvania-town/npc-%s-sheet.png' % n, S + 'npc-%s.png' % n)

# ---- environment
cp(ART + '/gothicvania-town/background.png', E + 'sky-clouds.png')   # clouds and snowy peaks
cp(MSC + '/env/sky.png', E + 'sky-moon.png')                         # moon sky (cemetery pack, as Moonshadow built it)
cp(MSC + '/env/mountains.png', E + 'crags.png')                      # cemetery mountains
cp(MSC + '/env/clouds.png', E + 'clouds.png')                        # patreon clouds (fog)
cp(MSC + '/env/graves.png', E + 'graves.png')                        # graveyard hill
cp(ART + '/gothicvania-town/houses.png', E + 'houses.png')
cp(ART + '/gothicvania-town/props.png', E + 'props.png')
cp(ART + '/gothicvania-bridge-expansion/tree.png', E + 'tree.png')
cp(ART + '/gothicvania-cemetery/objects.png', E + 'cem-objects.png')
for n in ['bg', 'montain-far', 'mountains', 'trees', 'foreground-trees']:
    cp(ART + '/ansimuz-mountain-dusk/layers/parallax-mountain-%s.png' % n, E + 'md-%s.png' % n)
for n in ['back-trees', 'middle-trees', 'front-trees', 'lights']:
    cp(ART + '/ansimuz-forest-bg/layers/parallax-forest-%s.png' % n, E + 'fo-%s.png' % n)
for n in ['back', 'middle', 'near']:
    cp(ART + '/gothicvania-rocky-pass/%s.png' % n, E + 'rp-%s.png' % n)

# ---- music: cuts of tracks shipped in Moonshadow Castle II (licences in CREDITS.md)
MUSIC = {
    'title': ('garden.ogg', 104), 'prologue': ('prologue.mp3', 90), 'fishing': ('aqueduct.ogg', 124),
    'mountain': ('ending.ogg', 130), 'market': ('shop.ogg', 113), 'canal': ('title.ogg', 125),
    'frontier': ('great_hall.ogg', 111), 'snow': ('ice_vault.ogg', 114), 'capital': ('library.ogg', 128),
    'fortress': ('throne.mp3', 140), 'road1': ('armory.ogg', 120), 'road2': ('forge.mp3', 115),
    'road3': ('crypt.mp3', 70), 'boss': ('boss.ogg', 130), 'boss2': ('boss2.mp3', 130),
    'final': ('final_boss.ogg', 140), 'gameover': ('game_over.mp3', 34), 'ending': ('true_ending.ogg', 146),
}
if '--music' in sys.argv:
    for slot, (f, dur) in MUSIC.items():
        src = MSC + '/music/' + f
        dst = OUT + '/music/' + slot + '.mp3'
        fade = max(0, dur - 2.5)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-t', str(dur), '-af', 'afade=t=out:st=%s:d=2.5,loudnorm=I=-17:TP=-1.5' % fade,
                        '-ac', '2', '-ar', '44100', '-b:a', '96k', '-map_metadata', '-1', '-vn', dst], check=True)
        print(slot, os.path.getsize(dst) // 1024, 'KB')
print('done')
