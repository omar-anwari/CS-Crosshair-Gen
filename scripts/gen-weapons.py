import re
import sys

text = open(sys.argv[1], encoding='utf8').read()
out_path = sys.argv[2]

WEAPONS = [
    ('weapon_knife', 'Knife', 0),
    ('weapon_glock', 'Glock-18', 0),
    ('weapon_usp_silencer', 'USP-S', 1),
    ('weapon_deagle', 'Desert Eagle', 0),
    ('weapon_mp9', 'MP9', 0),
    ('weapon_mp5sd', 'MP5-SD', 0),
    ('weapon_p90', 'P90', 0),
    ('weapon_nova', 'Nova', 0),
    ('weapon_ak47', 'AK-47', 0),
    ('weapon_m4a1', 'M4A4', 0),
    ('weapon_m4a1_silencer', 'M4A1-S', 1),
]
FIELDS = {
    'spread': 'm_flSpread',
    'stand': 'm_flInaccuracyStand',
    'crouch': 'm_flInaccuracyCrouch',
    'move': 'm_flInaccuracyMove',
    'jump': 'm_flInaccuracyJump',
    'jumpInitial': 'm_flInaccuracyJumpInitial',
    'jumpApex': 'm_flInaccuracyJumpApex',
    'land': 'm_flInaccuracyLand',
    'fire': 'm_flInaccuracyFire',
    'recoveryStand': 'm_flRecoveryTimeStand',
    'recoveryCrouch': 'm_flRecoveryTimeCrouch',
    'recoveryStandFinal': 'm_flRecoveryTimeStandFinal',
    'recoveryCrouchFinal': 'm_flRecoveryTimeCrouchFinal',
    'recoveryStartBullet': 'm_nRecoveryTransitionStartBullet',
    'recoveryEndBullet': 'm_nRecoveryTransitionEndBullet',
    'recoil': 'm_flRecoilMagnitude',
    'cycleTime': 'm_flCycleTime',
    'maxSpeed': 'm_flMaxSpeed',
}

blocks = {m.group(1): m.group(2) for m in re.finditer(r'\n\t(\w+) = \n\t\{(.*?)\n\t\}', text, re.S)}


def value(block, key, index):
    m = re.search(r'\n\t\t' + key + r' = (\[[^\]]*\]|[-\d.]+)', block)
    if not m:
        raise KeyError(key)
    v = m.group(1)
    if v.startswith('['):
        nums = [float(x) for x in v.strip('[] ').split(',')]
        return nums[min(index, len(nums) - 1)]
    return float(v)


lines = [
    'export interface WeaponStats {',
    '    id: string;',
    '    name: string;',
] + [f'    {k}: number;' for k in FIELDS] + [
    '}',
    '',
    'export const WEAPONS: WeaponStats[] = [',
]
for wid, name, idx in WEAPONS:
    b = blocks[wid]
    if 'm_bShowCrosshair = false' in b:
        print(f'skipping {wid}: no crosshair in game', file=sys.stderr)
        continue
    vals = ', '.join(f'{k}: {value(b, f, idx):g}' for k, f in FIELDS.items())
    lines.append(f"    {{ id: '{wid}', name: '{name}', {vals} }},")
lines += ['];', '']
open(out_path, 'w', encoding='utf8', newline='\n').write('\n'.join(lines))
print(f'wrote {out_path}')
