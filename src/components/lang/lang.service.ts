import { Injectable } from '@nestjs/common';
import { ICONS } from '../../icons';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

@Injectable()
export class LangService {
  private async createLangField() {
    try {
      const output = (
        await execAsync('xkblayout-state print %s')
      ).stdout.trim();
      const icon = ICONS.keyboard;

      //  ru
      return `${icon} ${output}`;
    } catch {
      return false;
    }
  }

  results() {
    return this.createLangField();
  }
}
