import { IllustrationId } from '../components/StoryIllustration';

export type StorySentence = {
  id: string;
  hanzi: string;
  pinyin: string;
  jyutping: string;
  english: string;
  illustration: IllustrationId;
};

export type Story = {
  id: string;
  title: string;
  description: string;
  sentences: StorySentence[];
};

// Original beginner-level (HSK1-ish) stories written for this app. Pinyin should be reliable;
// Jyutping is more error-prone for a non-native-speaker source and is worth spot-checking
// against a native speaker or converter before trusting it for real pronunciation practice.
export const STORIES: Story[] = [
  {
    id: 'the-little-cat',
    title: 'The Little Cat',
    description: 'A little cat who loves fish and is happy every day.',
    sentences: [
      {
        id: 's1',
        hanzi: '这是一只小猫。',
        pinyin: 'zhè shì yī zhī xiǎo māo.',
        jyutping: 'ze5 si6 jat1 zek3 siu2 maau1.',
        english: 'This is a little cat.',
        illustration: 'cat-sitting',
      },
      {
        id: 's2',
        hanzi: '小猫很喜欢吃鱼。',
        pinyin: 'xiǎo māo hěn xǐ huān chī yú.',
        jyutping: 'siu2 maau1 han2 hei2 fun1 hek3 jyu4.',
        english: 'The little cat loves to eat fish.',
        illustration: 'cat-eating-fish',
      },
      {
        id: 's3',
        hanzi: '它每天都很开心。',
        pinyin: 'tā měi tiān dōu hěn kāi xīn.',
        jyutping: 'taa1 mui5 tin1 dou1 han2 hoi1 sam1.',
        english: 'It is happy every day.',
        illustration: 'cat-happy',
      },
    ],
  },
  {
    id: 'sun-and-moon',
    title: 'The Sun and the Moon',
    description: 'A short, simple look at the sky during the day and at night.',
    sentences: [
      {
        id: 's1',
        hanzi: '天上有太阳。',
        pinyin: 'tiān shàng yǒu tài yáng.',
        jyutping: 'tin1 soeng6 jau5 taai3 joeng4.',
        english: 'There is a sun in the sky.',
        illustration: 'sun-in-sky',
      },
      {
        id: 's2',
        hanzi: '太阳很亮。',
        pinyin: 'tài yáng hěn liàng.',
        jyutping: 'taai3 joeng4 han2 loeng6.',
        english: 'The sun is very bright.',
        illustration: 'sun-bright',
      },
      {
        id: 's3',
        hanzi: '晚上有月亮。',
        pinyin: 'wǎn shàng yǒu yuè liàng.',
        jyutping: 'maan5 soeng6 jau5 jyut6 loeng6.',
        english: 'At night there is a moon.',
        illustration: 'moon-at-night',
      },
      {
        id: 's4',
        hanzi: '月亮很美。',
        pinyin: 'yuè liàng hěn měi.',
        jyutping: 'jyut6 loeng6 han2 mei5.',
        english: 'The moon is very beautiful.',
        illustration: 'moon-beautiful',
      },
    ],
  },
  {
    id: 'trip-to-the-park',
    title: 'A Trip to the Park',
    description: 'A family goes to the park on a nice day.',
    sentences: [
      {
        id: 's1',
        hanzi: '今天天气很好。',
        pinyin: 'jīn tiān tiān qì hěn hǎo.',
        jyutping: 'gam1 tin1 tin1 hei3 han2 hou2.',
        english: 'Today the weather is very nice.',
        illustration: 'park-nice-day',
      },
      {
        id: 's2',
        hanzi: '我们去公园玩。',
        pinyin: 'wǒ men qù gōng yuán wán.',
        jyutping: 'ngo5 mun4 heoi3 gung1 jyun4 waan2.',
        english: 'We go to the park to play.',
        illustration: 'family-walking',
      },
      {
        id: 's3',
        hanzi: '公园里有很多花。',
        pinyin: 'gōng yuán lǐ yǒu hěn duō huā.',
        jyutping: 'gung1 jyun4 leoi5 jau5 han2 do1 faa1.',
        english: 'There are many flowers in the park.',
        illustration: 'park-flowers',
      },
      {
        id: 's4',
        hanzi: '我们都很开心。',
        pinyin: 'wǒ men dōu hěn kāi xīn.',
        jyutping: 'ngo5 mun4 dou1 han2 hoi1 sam1.',
        english: 'We are all very happy.',
        illustration: 'family-happy',
      },
    ],
  },
  {
    id: 'the-hungry-dog',
    title: 'The Hungry Little Dog',
    description: 'A little dog gets hungry and mom helps out.',
    sentences: [
      {
        id: 's1',
        hanzi: '小狗肚子饿了。',
        pinyin: 'xiǎo gǒu dù zi è le.',
        jyutping: 'siu2 gau2 tou5 zi2 ngo6 liu5.',
        english: "The little dog's tummy is hungry.",
        illustration: 'dog-hungry',
      },
      {
        id: 's2',
        hanzi: '它想吃东西。',
        pinyin: 'tā xiǎng chī dōng xi.',
        jyutping: 'taa1 soeng2 hek3 dung1 sai1.',
        english: 'It wants to eat something.',
        illustration: 'dog-wants-food',
      },
      {
        id: 's3',
        hanzi: '妈妈给它一条鱼。',
        pinyin: 'mā ma gěi tā yī tiáo yú.',
        jyutping: 'maa4 maa4 kap1 taa1 jat1 tiu4 jyu4.',
        english: 'Mom gives it a fish.',
        illustration: 'mom-gives-fish',
      },
      {
        id: 's4',
        hanzi: '小狗很开心地吃鱼。',
        pinyin: 'xiǎo gǒu hěn kāi xīn de chī yú.',
        jyutping: 'siu2 gau2 han2 hoi1 sam1 dei6 hek3 jyu4.',
        english: 'The little dog happily eats the fish.',
        illustration: 'dog-eating-fish',
      },
    ],
  },
];

export function getStory(storyId: string): Story | undefined {
  return STORIES.find((s) => s.id === storyId);
}
