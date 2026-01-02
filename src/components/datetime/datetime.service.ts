import { Injectable } from '@nestjs/common';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

const customRuLocale = {
  ...ru,
  localize: {
    ...ru.localize,
    day: (n: number) => {
      const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
      return days[n];
    },
    month: (n: number) => {
      const months = [
        'Янв',
        'Фев',
        'Мар',
        'Апр',
        'Май',
        'Июн',
        'Июл',
        'Авг',
        'Сен',
        'Окт',
        'Ноя',
        'Дек',
      ];
      return months[n];
    },
  },
};

@Injectable()
export class DatetimeService {
  private createDatetimeField() {
    try {
      const maxLength = 19;
      const date = new Date();
      const formattedDate = format(date, 'EEE d MMM, HH:mm:ss', {
        locale: customRuLocale,
      });

      // Вт 17 Окт, 18:10:20
      return formattedDate.padStart(maxLength, ' ');
    } catch {
      return false;
    }
  }

  results() {
    return this.createDatetimeField();
  }
}
