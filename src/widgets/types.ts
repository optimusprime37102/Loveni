export type DaysTogetherWidgetProps = {
  title: string;
  meInitial: string;
  partnerInitial: string;
  daysCount: string;
  anniversaryLabel: string;
  anniversaryDate: string;
  cardBgUri: string;
  iconUri: string;
  heartIconUri: string;
};

export type MoodTodayWidgetProps = {
  title: string;
  moodLabel: string;
  caption: string;
  emoji: string;
  cardBgUri: string;
};

export type LoveNoteWidgetProps = {
  title: string;
  line: string;
  cardBgUri: string;
};

export const DAYS_WIDGET_INITIAL: DaysTogetherWidgetProps = {
  title: 'Days Together',
  meInitial: 'Y',
  partnerInitial: 'P',
  daysCount: '428',
  anniversaryLabel: 'Anniversary',
  anniversaryDate: 'Feb 14, 2027',
  cardBgUri: '',
  iconUri: '',
  heartIconUri: '',
};

export const MOOD_WIDGET_INITIAL: MoodTodayWidgetProps = {
  title: "Aeni's Mood",
  moodLabel: 'Happy',
  caption: 'No note yet',
  emoji: '😊',
  cardBgUri: '',
};

export const NOTE_WIDGET_INITIAL: LoveNoteWidgetProps = {
  title: "Today's Note",
  line: "Can't wait to see you ♡",
  cardBgUri: '',
};
