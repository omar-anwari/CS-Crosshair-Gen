# CS2 Crosshair Generator

A small project that'll let people create custom crosshairs for CS2 in their browser. Live at https://crosshair.omaranwari.com

## Features

- **Crosshair Visualization**: Live preview at its real size on a map, with an enlarged view next to it
- **Custom Controls**: Adjust the colour, size, outline, and style of the crosshair. Has all 10 of CS2's styles with the same settings the game shows for each one. Drag the sliders or type in exact numbers
- **Dynamic Crosshairs**: Dynamic styles move like they do in game. Pick a weapon, then use WASD to run, Shift to walk, C to crouch, Space to jump, and hold left click to fire
- **Code Parsing**: Import and parse the crosshair code that CS2 gives you so you can quickly recreate/modify it. Old `CSGO-` codes still work and get converted to the new format
- **Share Codes**: Generates a CS2 share code and console commands you can paste straight into the game
- **Pro Crosshairs**: Start from a pro player's crosshair
- **History**: The last 8 crosshairs you imported or picked are saved in your browser
- **Map Backgrounds**: Preview your crosshair on a few different maps, with an agent to aim at that you can turn off

## Thanks
Thanks to https://prosettings.net/ for their site. Helped me figure out how to parse the codes. That shit hard. The pro crosshairs come from their player pages too

Thanks to [csgo-sharecode](https://github.com/akiver/csgo-sharecode) for handling the new CS2 code formats, and [Source 2 Viewer](https://valveresourceformat.github.io) for getting the weapon data and agent models out of the game files. The agents and maps belong to Valve

## To Do/Add
- [x] Add agents in screenshots
- [x] Figure out how to add dynamic crosshairs
- [x] Check the circle, square, and quadrant styles against the game
- [x] Add jumping back to the dynamic preview once it's checked against more weapons

## Getting Started

To get started with the CS2 Crosshair Generator, follow these steps:

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/omar-anwari/CS-Crosshair-Gen.git
   cd CS-Crosshair-Gen
   ```

2. **Install Dependencies**:
   Make sure you have Node.js installed, then run:
   ```bash
   npm install
   ```

3. **Run the Development Server**:
   Start the application in development mode:
   ```bash
   npm run dev
   ```

4. **Open in Browser**:
   Navigate to `http://localhost:3000` in your web browser to view the application.

## Updating Weapon Stats

The dynamic crosshairs use each weapon's accuracy stats straight from the game. These are stored in `src/data/weapons.ts`, which is made by `scripts/gen-weapons.py`. If Valve changes weapon accuracy in an update, follow these steps to get the new numbers:

1. **Extract the Weapon Data**:
   Use [Source 2 Viewer](https://valveresourceformat.github.io)'s CLI to pull the weapon data out of the game files:
   ```bash
   Source2Viewer-CLI.exe -i "<CS2 install>/game/csgo/pak01_dir.vpk" -d -o <some-folder> -f scripts/weapons.vdata_c
   ```

2. **Regenerate the Weapon Stats**:
   Make sure you have Python installed, then run:
   ```bash
   python scripts/gen-weapons.py <some-folder>/scripts/weapons.vdata src/data/weapons.ts
   ```

To add a weapon to the dropdown, add it to the `WEAPONS` list in `scripts/gen-weapons.py` and run it again. Sniper rifles get skipped since the game doesn't draw a crosshair for them.

## Matching the Game

The crosshair drawing in `src/utils/crosshairGeometry.ts` and the movement in `src/utils/dynamicSpread.ts` follow the code in CS2's own `client.dll` and crosshair shader (version 1.42.0.2). All 10 styles were compared pixel by pixel against a copy of that code, and the share codes and console commands against the game's own format. An update from Valve could change any of it.

Old `CSGO-xxxxx` codes from before the pixel crosshairs are converted with rules people measured in game, since CS2 no longer reads those itself. They can be a pixel off.

## Design

The layout follows CS2's own crosshair settings, with the preview across the top and the settings under it. The colours are variables at the top of `src/app/globals.css`, which has all of the styling.

## Project Structure

- `src/app`: Contains the main application layout and global styles.
- `src/components`: Includes reusable components for crosshair visualization, controls, code parsing, and pro crosshairs. The settings rows are built from the pieces in `Controls.tsx`.
- `src/utils`: Contains the share code parsing, crosshair drawing, and the dynamic crosshair simulation.
- `src/data`: Pro crosshair presets and the weapon stats used for dynamic crosshairs.
- `src/types`: Defines TypeScript types and interfaces for crosshair data.
- `scripts`: Script for regenerating the weapon stats from the game files.
- `public/images`: Map backgrounds for the preview. The `_agent` images are see-through layers that go on top of the matching map.

## Contributing

Contributions are welcome! If you have suggestions for improvements or new features, please open an issue or submit a pull request and I'll get to it when I can

## License

MIT