import { Injectable } from '@nestjs/common';
import { ICONS } from '../../icons';
import { INetworkStorage } from './interfaces';
import { exec } from 'child_process';
import { promisify } from 'util';
import { isNull } from 'lodash';

const execAsync = promisify(exec);

@Injectable()
export class NetworkService {
  private data: INetworkStorage = {
    currentRx: 0,
    previousRx: 0,
    currentTx: 0,
    previousTx: 0,
    lastTimestamp: 0,
    status: 'inactive',
  };

  private getDecodedCmdResult(matched: RegExpMatchArray, collumn: number) {
    return Number(matched[collumn]);
  }

  private formatSpeed(bytesPerSecond: number): string {
    if (bytesPerSecond >= 1024 * 1024) {
      return `${(bytesPerSecond / (1024 * 1024)).toFixed(2)} MB/s`;
    } else if (bytesPerSecond >= 1024) {
      return `${(bytesPerSecond / 1024).toFixed(2)} KB/s`;
    } else {
      return `${bytesPerSecond} B/s`;
    }
  }

  getBytesPerSecond(current: number, previous: number, passedTime: number) {
    const delta = current - previous;

    if (passedTime <= 0) {
      return 0;
    }

    const bytesPerSecond = Math.round((delta * 1000) / passedTime);

    return bytesPerSecond;
  }

  private async getCurrentRxTxSpeed() {
    const output = (
      await execAsync('cat /proc/net/dev | grep wlp2s0')
    ).stdout.trim();
    const regexp = /^\w+:\s+(\d+)(?:\s+\d+){8}\s+(\d+)/;
    const matched = output.match(regexp);

    if (isNull(matched)) {
      return false;
    }

    const rx = this.getDecodedCmdResult(matched, 1);
    const tx = this.getDecodedCmdResult(matched, 2);

    this.data.currentRx = rx;
    this.data.currentTx = tx;

    if (this.data.status === 'inactive') {
      this.data.previousRx = rx;
      this.data.previousTx = tx;

      this.data.lastTimestamp = Date.now();
      this.data.status = 'active';
    }

    const passedTime = Date.now() - this.data.lastTimestamp;
    this.data.lastTimestamp = Date.now();

    const rxBytesPerSecond = this.getBytesPerSecond(
      this.data.currentRx,
      this.data.previousRx,
      passedTime,
    );

    const txBytesPerSecond = this.getBytesPerSecond(
      this.data.currentTx,
      this.data.previousTx,
      passedTime,
    );

    this.data.previousRx = this.data.currentRx;
    this.data.previousTx = this.data.currentTx;

    return {
      download: this.formatSpeed(rxBytesPerSecond),
      upload: this.formatSpeed(txBytesPerSecond),
    };
  }

  private async createNetworkField() {
    try {
      const currentRxTxSpeed = await this.getCurrentRxTxSpeed();

      if (!currentRxTxSpeed) {
        return currentRxTxSpeed;
      }

      const { download, upload } = currentRxTxSpeed;
      const maxLength = 11;

      let uploadFieldValue = upload;
      let downloadFieldValue = download;

      if (upload.length < maxLength) {
        uploadFieldValue = upload.padStart(maxLength, ' ');
      }

      if (download.length < maxLength) {
        downloadFieldValue = download.padStart(maxLength, ' ');
      }

      //  10 B/s |  30 KB/s
      return `${ICONS.upload} ${uploadFieldValue} ${ICONS.verticalLine} ${ICONS.download} ${downloadFieldValue}`;
    } catch {
      return false;
    }
  }

  results() {
    return this.createNetworkField();
  }
}
