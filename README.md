# CS2 Crosshair Generator

A small project that'll let people create custom crosshairs for CS2 in their browser.

## Features

- **Crosshair Visualization**: Live preview as you create the crosshair
- **Custom Controls**: Adjust the colour, size, outline, and style of the crosshair. Has all 10 of CS2's styles with the same settings the game shows for each one
- **Dynamic Crosshairs**: Dynamic styles move like they do in game. Pick a weapon, then use WASD to run, Shift to walk, C to crouch, and hold left click to fire
- **Code Parsing**: Import and parse the crosshair code that CS2 gives you so you can quickly recreate/modify it. Old `CSGO-` codes still work and get converted to the new format
- **Share Codes**: Generates a CS2 share code and console commands you can paste straight into the game
- **Preset Selection**: Build off of some premade presets
- **Map Backgrounds**: Preview your crosshair on a few different maps

## Thanks
Thanks to https://prosettings.net/ for their site. Helped me figure out how to parse the codes. That shit hard

Thanks to [csgo-sharecode](https://github.com/akiver/csgo-sharecode) for handling the new CS2 code formats, and [Source 2 Viewer](https://valveresourceformat.github.io) for getting the weapon data out of the game files

## To Do/Add
- [ ] Add agents in screenshots
- [x] Figure out how to add dynamic crosshairs
- [ ] Check the circle, square, and quadrant styles against the game
- [ ] Add jumping back to the dynamic preview once it's checked against more weapons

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

## Project Structure

- `src/app`: Contains the main application layout and global styles.
- `src/components`: Includes reusable components for crosshair visualization, controls, code parsing, and preset selection.
- `src/utils`: Contains the share code parsing, crosshair drawing, and the dynamic crosshair simulation.
- `src/data`: Pro crosshair presets and the weapon stats used for dynamic crosshairs.
- `src/types`: Defines TypeScript types and interfaces for crosshair data.
- `scripts`: Script for regenerating the weapon stats from the game files.
- `public/images`: Map backgrounds for the preview.

## Contributing

Contributions are welcome! If you have suggestions for improvements or new features, please open an issue or submit a pull request and I'll get to it when I can

## License

This project is licensed under the MIT License. See the LICENSE file for more details.