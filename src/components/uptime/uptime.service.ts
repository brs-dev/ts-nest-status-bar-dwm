import { Injectable } from '@nestjs/common';
import { ICONS } from '../../icons';
import { isNull } from 'lodash';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

@Injectable()
export class UptimeService {
  private async createUptimeField() {
    try {
      const output = (await execAsync('cat /proc/uptime')).stdout.trim();
      const regexp = /(\d+\.\d+)\s(?=\d+\.\d+)/;
      const matched = output.match(regexp);

      if (isNull(matched)) {
        return false;
      }

      const uptimeRaw = matched[1];

      const fullSeconds = Math.floor(Number(uptimeRaw));
      const fullMinutes = Math.floor(fullSeconds / 60);
      const fullHours = Math.floor(fullMinutes / 60);

      const seconds = fullSeconds - fullMinutes * 60;
      const minutes = fullMinutes - fullHours * 60;
      const hours = fullHours;

      const arrFields = [
        hours.toString().padStart(3, '0'),
        minutes.toString().padStart(2, '0'),
        seconds.toString().padStart(2, '0'),
      ];

      const uptime = arrFields.join(':');

      //  036:59:11
      return `${ICONS.laptop} ${uptime}`;
    } catch {
      return false;
    }
  }

  results() {
    return this.createUptimeField();
  }
}
