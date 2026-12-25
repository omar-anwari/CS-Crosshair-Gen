export interface WeaponStats {
    id: string;
    name: string;
    spread: number;
    stand: number;
    crouch: number;
    move: number;
    jump: number;
    jumpInitial: number;
    jumpApex: number;
    land: number;
    fire: number;
    recoveryStand: number;
    recoveryCrouch: number;
    recoveryStandFinal: number;
    recoveryCrouchFinal: number;
    recoveryStartBullet: number;
    recoveryEndBullet: number;
    recoil: number;
    cycleTime: number;
    maxSpeed: number;
}

export const WEAPONS: WeaponStats[] = [
    { id: 'weapon_knife', name: 'Knife', spread: 0, stand: 0, crouch: 0, move: 0, jump: 0, jumpInitial: 0, jumpApex: 0, land: 0, fire: 0, recoveryStand: 1, recoveryCrouch: 1, recoveryStandFinal: -1, recoveryCrouchFinal: -1, recoveryStartBullet: 0, recoveryEndBullet: 0, recoil: 0, cycleTime: 0.15, maxSpeed: 250 },
    { id: 'weapon_glock', name: 'Glock-18', spread: 0.002, stand: 0.0056, crouch: 0.0042, move: 0.01, jump: 0.08787, jumpInitial: 0.09662, jumpApex: 0, land: 0.000185, fire: 0.056, recoveryStand: 0.2, recoveryCrouch: 0.2, recoveryStandFinal: 0.33, recoveryCrouchFinal: 0.33, recoveryStartBullet: 0, recoveryEndBullet: 5, recoil: 18, cycleTime: 0.15, maxSpeed: 240 },
    { id: 'weapon_usp_silencer', name: 'USP-S', spread: 0.0015, stand: 0.0049, crouch: 0.00368, move: 0.01387, jump: 0.09448, jumpInitial: 0.0966, jumpApex: 0, land: 0.000198, fire: 0.052, recoveryStand: 0.349532, recoveryCrouch: 0.291277, recoveryStandFinal: 0.349532, recoveryCrouchFinal: 0.291277, recoveryStartBullet: 3, recoveryEndBullet: 10, recoil: 23, cycleTime: 0.17, maxSpeed: 240 },
    { id: 'weapon_deagle', name: 'Desert Eagle', spread: 0.002, stand: 0.0042, crouch: 0.00218, move: 0.0481, jump: 0.04055, jumpInitial: 0.54882, jumpApex: 0.33155, land: 4.3e-05, fire: 0.07223, recoveryStand: 0.8112, recoveryCrouch: 0.449927, recoveryStandFinal: 0.8112, recoveryCrouchFinal: 0.449927, recoveryStartBullet: 3, recoveryEndBullet: 10, recoil: 48.2, cycleTime: 0.225, maxSpeed: 230 },
    { id: 'weapon_mp9', name: 'MP9', spread: 0.0006, stand: 0.009, crouch: 0.008, move: 0.02904, jump: 0.05, jumpInitial: 0.03728, jumpApex: 0, land: 5.6e-05, fire: 0.0037, recoveryStand: 0.25789, recoveryCrouch: 0.184207, recoveryStandFinal: 0.25789, recoveryCrouchFinal: 0.184207, recoveryStartBullet: 2, recoveryEndBullet: 5, recoil: 21, cycleTime: 0.07, maxSpeed: 240 },
    { id: 'weapon_mp5sd', name: 'MP5-SD', spread: 0.0006, stand: 0.01, crouch: 0.0085, move: 0.03, jump: 0.0596, jumpInitial: 0.05541, jumpApex: 0, land: 0.000115, fire: 0.00218, recoveryStand: 0.437491, recoveryCrouch: 0.312494, recoveryStandFinal: 0.437491, recoveryCrouchFinal: 0.312494, recoveryStartBullet: 2, recoveryEndBullet: 5, recoil: 16, cycleTime: 0.08, maxSpeed: 235 },
    { id: 'weapon_p90', name: 'P90', spread: 0.001, stand: 0.01365, crouch: 0.01024, move: 0.031, jump: 0.09008, jumpInitial: 0.1046, jumpApex: 0, land: 8.2e-05, fire: 0.00285, recoveryStand: 0.372098, recoveryCrouch: 0.265784, recoveryStandFinal: 0.372098, recoveryCrouchFinal: 0.265784, recoveryStartBullet: 2, recoveryEndBullet: 5, recoil: 16, cycleTime: 0.07, maxSpeed: 230 },
    { id: 'weapon_nova', name: 'Nova', spread: 0.04, stand: 0.007, crouch: 0.00525, move: 0.03675, jump: 0.12631, jumpInitial: 0.1097, jumpApex: 0, land: 0.000236, fire: 0.00972, recoveryStand: 0.460517, recoveryCrouch: 0.328941, recoveryStandFinal: 0.460517, recoveryCrouchFinal: 0.328941, recoveryStartBullet: 2, recoveryEndBullet: 5, recoil: 143, cycleTime: 0.88, maxSpeed: 220 },
    { id: 'weapon_ak47', name: 'AK-47', spread: 0.0006, stand: 0.00641, crouch: 0.00481, move: 0.17506, jump: 0.14076, jumpInitial: 0.10094, jumpApex: 0, land: 0.000242, fire: 0.0078, recoveryStand: 0.368, recoveryCrouch: 0.305257, recoveryStandFinal: 0.506, recoveryCrouchFinal: 0.419728, recoveryStartBullet: 2, recoveryEndBullet: 5, recoil: 30, cycleTime: 0.1, maxSpeed: 215 },
    { id: 'weapon_m4a1', name: 'M4A4', spread: 0.0006, stand: 0.0049, crouch: 0.0041, move: 0.13788, jump: 0.09727, jumpInitial: 0.09441, jumpApex: 0, land: 0.000192, fire: 0.007, recoveryStand: 0.338941, recoveryCrouch: 0.2421, recoveryStandFinal: 0.466044, recoveryCrouchFinal: 0.332888, recoveryStartBullet: 2, recoveryEndBullet: 5, recoil: 23, cycleTime: 0.09, maxSpeed: 225 },
    { id: 'weapon_m4a1_silencer', name: 'M4A1-S', spread: 0.0005, stand: 0.0049, crouch: 0.0041, move: 0.122, jump: 0.0997, jumpInitial: 0.09677, jumpApex: 0, land: 0.000197, fire: 0.007, recoveryStand: 0.338941, recoveryCrouch: 0.2421, recoveryStandFinal: 0.466044, recoveryCrouchFinal: 0.332888, recoveryStartBullet: 2, recoveryEndBullet: 5, recoil: 21, cycleTime: 0.1, maxSpeed: 225 },
];
