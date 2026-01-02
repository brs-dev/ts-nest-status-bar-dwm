import { Injectable } from '@nestjs/common';
import { ICONS } from '../../icons';
import { exec } from 'child_process';
import { promisify } from 'util';
import { isNull } from 'lodash';

const execAsync = promisify(exec);

Injectable();
export class VolumeService {
  private async createVolumeField() {
    try {
      let icon = ICONS.volumeOn;
      const output = (
        await execAsync('pamixer --get-volume --get-mute')
      ).stdout.trim();
      const regexp = /(\w+)\s(\d+)/;
      const matched = output.match(regexp);

      if (isNull(matched)) {
        return false;
      }

      const mute = matched[1];
      const volume = matched[2];

      if (mute === 'true') {
        icon = ICONS.volumeOff;
      }

      //  50%
      return `${icon} ${volume}%`;
    } catch {
      return false;
    }
  }

  results() {
    return this.createVolumeField();
  }
}
