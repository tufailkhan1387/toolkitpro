import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import { promisify } from 'util';

const execPromise = promisify(exec);

/**
 * EPS Conversion Service using Ghostscript
 */
class EPSService {
  /**
   * Robust Ghostscript command detection
   */
  async findGsCommand() {
    // 1. Try default PATH
    const commands = ['gs', 'gswin64c', 'gswin32c', 'gs.exe'];
    for (const cmd of commands) {
      try {
        await execPromise(`${cmd} --version`);
        return cmd;
      } catch (e) {
        continue;
      }
    }

    // 2. Try Windows installation paths
    if (process.platform === 'win32') {
      const gsBaseDir = 'C:\\Program Files\\gs';
      if (fs.existsSync(gsBaseDir)) {
        try {
          const versions = fs.readdirSync(gsBaseDir).sort().reverse();
          for (const v of versions) {
            const binPath = path.join(gsBaseDir, v, 'bin');
            if (fs.existsSync(binPath)) {
              const executables = ['gswin64c.exe', 'gswin32c.exe', 'gs.exe'];
              for (const exe of executables) {
                const fullPath = path.join(binPath, exe);
                if (fs.existsSync(fullPath)) {
                  try {
                    await execPromise(`"${fullPath}" --version`);
                    return `"${fullPath}"`;
                  } catch (e) {
                    continue;
                  }
                }
              }
            }
          }
        } catch (e) {
          console.error('Error scanning Program Files:', e);
        }
      }
    }

    throw new Error('Ghostscript is not installed. Please download it from https://ghostscript.com/');
  }

  /**
   * Convert EPS to Image
   */
  async convert(inputPath, outputPath, format = 'png', dpi = 300) {
    if (!fs.existsSync(inputPath)) {
      throw new Error('Input file does not exist');
    }

    const gsCmd = await this.findGsCommand();
    
    // Support PNG and JPG
    let device = 'pngalpha';
    if (format.toLowerCase() === 'jpg' || format.toLowerCase() === 'jpeg') {
      device = 'jpeg';
    } else if (format.toLowerCase() !== 'png') {
      throw new Error('Unsupported format. Use "png" or "jpg".');
    }

    const gsCommand = `${gsCmd} -dSAFER -dBATCH -dNOPAUSE -sDEVICE=${device} -r${dpi} -sOutputFile="${outputPath}" "${inputPath}"`;

    try {
      await execPromise(gsCommand);
      if (fs.existsSync(outputPath)) {
        return outputPath;
      } else {
        throw new Error('Ghostscript finished but output file is missing.');
      }
    } catch (error) {
      throw new Error(`EPS Conversion failed: ${error.message}`);
    }
  }
}

export default new EPSService();
