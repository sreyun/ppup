// 高年级(五年级上/下)深度扩容题库:
// 补齐中英文阅读、名著文学、易错字词、修辞表达、英语将来时与唐宋名诗,让每个知识点至少 12 道不重复题目。
import { bankQ } from './tiny.js';

// ================= 五年级上(g5)补充中英文阅读至 >=12 =================
const g5Rd = bankQ('g5q1', 'g5.chn.reading', '联系借物喻人、对比衬托与关键语句体会文章主旨。');
const g5EngR = bankQ('g5q2', 'g5.eng.reading', '带着问题精读英语短文,定位关键词并做合理推断。');

const G5_PASSAGE_2 = '落花生不像桃子、石榴、苹果那样,把鲜红嫩绿的果实高高地挂在枝头上,使人一见就生爱慕之心。它把果实埋在地底,等到成熟,人们才挖出来。父亲说:“人要做有用的人,不要做只讲体面,而对别人没有好处的人。”';
const G5_EN_PASSAGE_2 = 'Lucy loves nature. Every Saturday morning, she rides her bike to the park with her camera. She takes pictures of birds, flowers and butterflies. Last week, her photo of a blue bird won first prize at her school art show!';

const G5_MORE = [
  g5Rd(3, '作者拿落花生和桃子、石榴、苹果作对比,突出了落花生什么特点?', '不炫耀外表、朴实无华', ['味道比苹果更酸', '长得比桃树更高', '颜色比石榴更红'], '把埋在地底的花生与挂在枝头的鲜艳水果对比,突出花生朴实不炫耀的特点。', { passage: G5_PASSAGE_2 }),
  g5Rd(5, '父亲借落花生想告诉孩子们做什么样的人?', '默默奉献、对别人和社会有用的人', ['只注重打扮外表的人', '一定要住在果园里的人', '每天吃很多花生的人'], '父亲借物喻人,教导孩子要做实在有用、不图虚名的人。', { passage: G5_PASSAGE_2 }),
  g5EngR(2, 'How does Lucy go to the park every Saturday morning?', 'By bike.', ['By bus.', 'By car.', 'On foot.'], '短文写“she rides her bike to the park”。', { lang: 'en', speak: G5_EN_PASSAGE_2, passage: G5_EN_PASSAGE_2 }),
  g5EngR(3, 'What does Lucy take with her to the park?', 'Her camera.', ['Her football.', 'Her umbrella.', 'Her guitar.'], '短文写“rides her bike to the park with her camera”。', { lang: 'en', speak: G5_EN_PASSAGE_2, passage: G5_EN_PASSAGE_2 }),
  g5EngR(4, 'What happened at Lucy’s school art show last week?', 'Her photo of a blue bird won first prize.', ['She sang a song on stage.', 'She painted a picture of a tiger.', 'She lost her camera.'], '短文最后一句写“her photo of a blue bird won first prize at her school art show”。', { lang: 'en', speak: G5_EN_PASSAGE_2, passage: G5_EN_PASSAGE_2 }),
  g5EngR(5, 'From the passage, what can we infer about Lucy?', 'She is good at photography and enjoys outdoor life.', ['She dislikes animals and plants.', 'She stays indoors every weekend.', 'She does not know how to ride a bike.'], '她每周六骑车去公园拍鸟和花并获一等奖,说明她热爱自然且擅长摄影。', { lang: 'en', speak: G5_EN_PASSAGE_2, passage: G5_EN_PASSAGE_2 }),
];

// ================= 五年级下(g5b) =================
const g5bW = bankQ('g5bq1', 'g5b.chn.words', '辨析易错字形、成语感情色彩和词义轻重。');
const g5bLit = bankQ('g5bq2', 'g5b.chn.literature', '熟记四大名著的作者、人物绰号与经典情节。');
const g5bRhet = bankQ('g5bq3', 'g5b.chn.rhetoric', '体会动静结合、侧面烘托、比喻拟人与反问的表达效果。');
const g5bRd = bankQ('g5bq4', 'g5b.chn.reading', '从人物神态、动作描写和环境烘托中把握中心思想。');
const g5bHlth = bankQ('g5bq5', 'g5b.eng.health', '掌握健康生活、看病就医表达和 should/shouldn’t 建议句型。');
const g5bFut = bankQ('g5bq6', 'g5b.eng.future', '熟练运用 will / be going to 将来时与情态动词 can/must/may。');
const g5bPc = bankQ('g5bq7', 'g5b.poem.classic', '理解五年级下册古诗的童趣、爱国情怀与名句意境。');
const g5bPe = bankQ('g5bq8', 'g5b.poem.ext', '品味唐宋边塞诗、田园诗与送别诗的情感与手法。');

const G5B_PASSAGE_2 = '诸葛亮笑着说:“雾这样大,曹操一定不敢派兵出来。我们只管饮酒取乐,雾散了就回去。”曹操得知江上有动静,果然下令只管朝江中放箭。天渐渐亮了,雾还没有散,船两边草把子上都插满了箭。诸葛亮下令把船调过来,另一面也受满了箭。';

const G5B_MORE = [
  g5bW(1, '下面哪一个词语书写完全正确?', '肃然起敬', ['肃然起静', '情不自尽', '神机妙蒜'], '“肃然起敬”表示产生敬佩之情;其余应写作“情不自禁”“神机妙算”。'),
  g5bW(2, '“胸有成竹”形容做事之前怎么样?', '心里已经有了成熟的打算和把握', ['院子里种了很多竹子', '手里拿着一根竹竿', '心里非常紧张害怕'], '原指画竹前心里已有竹子的完整形象,比喻做事已有充分把握。'),
  g5bW(3, '“手疾眼快”中的“疾”是什么意思?', '快、迅速', ['生病', '讨厌', '痛苦'], '“手疾眼快”指动作迅速、眼光敏锐,“疾”表示快。'),
  g5bW(4, '下面哪一组词语感情色彩完全一致(都是褒义词)?', '神机妙算、舍己为人', ['趾高气扬、鞠躬尽瘁', '雪中送炭、自相矛盾', '心惊胆战、乐于助人'], '“神机妙算”“舍己为人”都是赞美人的褒义词。'),
  g5bLit(1, '《草船借箭》的故事出自哪一部古典名著?', '《三国演义》', ['《水浒传》', '《西游记》', '《红楼梦》'], '《草船借箭》出自罗贯中的《三国演义》,主角是诸葛亮。'),
  g5bLit(2, '《景阳冈》中赤手空拳打死猛虎的好汉是谁?', '武松', ['鲁智深', '林冲', '李逵'], '《水浒传》中武松在景阳冈打虎,人称“行者武松”。'),
  g5bLit(3, '《红楼梦》的作者是清代哪位文学家?', '曹雪芹', ['吴承恩', '施耐庵', '罗贯中'], '曹雪芹创作《红楼梦》;吴承恩《西游记》,施耐庵《水浒传》,罗贯中《三国演义》。'),
  g5bLit(4, '《猴王出世》中,石猴因为率先跳进哪里而被群猴拜为“美猴王”?', '水帘洞', ['盘丝洞', '火焰山', '流沙河'], '石猴勇敢跳进瀑布后面的水帘洞,为大家找到安身之处,被尊为美猴王。'),
  g5bLit(5, '《三国演义》中,“温酒斩华雄”“过五关斩六将”写的是哪位名将?', '关羽', ['张飞', '赵云', '周瑜'], '这两个经典情节都展现了武圣关羽的勇武与忠义。'),
  g5bRhet(2, '“天上的星星快活地眨着眼睛。”这句话用了什么修辞?', '拟人', ['夸张', '反问', '对比'], '让星星像人一样“快活地眨着眼睛”,是拟人。'),
  g5bRhet(3, '“他一巴掌能把山拍平!”这句话用了什么修辞?', '夸张', ['比喻', '设问', '排比'], '故意把力气极度放大,是夸张。'),
  g5bRhet(4, '“白浪翻滚,形成一堵两丈多高的水墙。”这句话运用了什么修辞手法来突出浪高势猛?', '比喻', ['拟人', '设问', '反问'], '把翻滚的白浪比作“两丈多高的水墙”,是用比喻突出浪高势猛。'),
  g5bRhet(5, '写威尼斯白天小艇穿梭热闹、夜晚万籁俱寂,这种写法叫什么?', '动静结合', ['首尾倒置', '借物喻人', '自问自答'], '白天的动态热闹与夜晚的静态安宁相映成趣,叫动静结合。'),
  g5bRd(1, '诸葛亮为什么敢在大雾天把船靠近曹军水寨?', '他算准曹操生性多疑,大雾中不敢派兵只敢放箭', ['他带了十万名士兵', '曹操已经睡着了', '江上没有水'], '诸葛亮深知曹操多疑,料定对方在大雾中不敢轻举妄动。', { passage: G5B_PASSAGE_2 }),
  g5bRd(2, '船一边插满箭后,诸葛亮为什么下令把船调过来?', '既能多受箭,又能保持船身平衡不倾覆', ['因为船开错方向了', '想让士兵欣赏风景', '船桨坏了一边'], '掉头受箭既使另一面也受满箭,又让船左右配重平衡。', { passage: G5B_PASSAGE_2 }),
  g5bRd(3, '从“诸葛亮笑着说”的“笑”字中,可以看出他怎样的性格?', '胸有成竹、从容镇定', ['非常害怕、故作轻松', '轻敌大意、毫不准备', '对士兵很不满意'], '大敌当前仍谈笑风生,足见诸葛亮料事如神、胸有成竹。', { passage: G5B_PASSAGE_2 }),
  g5bRd(4, '短文体现了诸葛亮不仅懂天文气象,还精通什么?', '洞察人心的心理谋略', ['做木工造房子', '种庄稼养蚕', '写书法画山水'], '既算准大雾天气,又摸透曹操多疑心理,展现了高超谋略。', { passage: G5B_PASSAGE_2 }),
  g5bHlth(3, 'To keep healthy, we should eat plenty of fresh ___.', 'vegetables and fruit', ['candy and cola', 'chips and ice cream', 'cakes and chocolate'], '多吃新鲜蔬果(vegetables and fruit)有益健康。', { lang: 'en', speak: 'We should eat plenty of fresh vegetables and fruit.' }),
  g5bFut(3, 'What ___ you going to do this summer holiday?', 'are', ['is', 'am', 'will'], 'be going to 句型中,主语 you 搭配 are。', { lang: 'en', speak: 'What are you going to do this summer holiday?' }),
  g5bFut(4, 'I ___ finish my science project before Friday. Don’t worry!', 'will', ['was', 'did', 'am'], '表示承诺或将来打算,用 will + 动词原形 finish。', { lang: 'en', speak: 'I will finish my science project before Friday.' }),
  g5bPc(3, '杜甫《闻官军收河南河北》被称为他“生平第一快诗”,表达了什么心情?', '听闻战乱平定、可以还乡的狂喜', ['离别故乡的忧伤', '秋夜思亲的孤寂', '厌倦官场的无奈'], '“漫卷诗书喜欲狂”“白日放歌须纵酒”洋溢着收复失地的狂喜。'),
  g5bPc(4, '王昌龄《从军行》“不破楼兰终不还”抒发了戍边将士怎样的情怀?', '誓死报国、不胜不归的豪情壮志', ['想早点回家休息', '害怕沙漠风沙', '抱怨路途遥远'], '哪怕战甲磨穿,不击破敌人绝不归还,展现炽热的爱国豪情。'),
  g5bPe(3, '杨万里《稚子弄冰》和雷震《村晚》共同表现了什么主题?', '古代乡村儿童天真烂漫的童趣', ['边塞战争的残酷', '冬天行路的艰难', '宫廷宴会的奢华'], '脱冰当钲敲、横坐牛背吹短笛,都生动刻画了无忧无虑的童真。'),
  g5bPe(4, '王之涣《凉州词》中“春风不度玉门关”描绘了边塞怎样的景象?', '苍凉辽阔、远离中原的边关风貌', ['春天繁花似锦的江南', '热闹繁华的长安街市', '绿树成荫的小村庄'], '玉门关外春风难至,以苍凉辽阔的边塞景象烘托戍边将士的思乡之情。'),
];

export const EXPAND_HIGH = {
  g5: G5_MORE,
  g5b: G5B_MORE,
};
