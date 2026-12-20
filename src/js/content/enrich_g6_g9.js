// 6-9 年级(初中四学年八学期)拓展拔尖题库:
// 为 g6..g9b 每学期补齐 6 个拓展知识点(math.think / chn.extread / eng.dialog / eng.read / poem.apprec / poem.famous),
// 每知识点 6 题(含 4-5 星难题),共 288 题,全面覆盖上海初中数理思维、名著精读、双语情景与古诗词深度鉴赏。

function mkQ(id, kp, difficulty, stem, correct, wrongs, h1, h2, lang) {
  const shift = [...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 4;
  const arr = wrongs.slice(0, 3);
  arr.splice(shift, 0, correct);
  const q = {
    id,
    kp,
    type: 'choice',
    difficulty,
    stem,
    options: arr,
    answer: shift,
    hints: [h1, h2, `正确答案是“${correct}”。${h2}`],
    ext: true,
  };
  if (lang) q.lang = lang;
  return q;
}

const ENRICH_G6_G9_SPEC = {
  g6: {
    'math.think': [
      [2, '把 180 分解素因数,不同素因数的和是:(  )', '10', ['8', '12', '15'], '先写出 180 的素因数分解式。', '180 = 2²×3²×5,不同素因数为 2、3、5,和为 2+3+5=10。'],
      [3, '一个数除以 3 余 2,除以 5 余 3,这个数最小是:(  )', '8', ['13', '18', '23'], '按除以 5 余 3 依次列举 3, 8, 13…。', '8÷3=2余2,8÷5=1余3,最小为 8。'],
      [3, '一件商品先涨价 20%,再降价 20%,现价是原价的:(  )', '96%', ['100%', '98%', '92%'], '设原价为 100 元分步计算。', '100×1.2×0.8=96 元,即原价的 96%。'],
      [4, '已知 a:b = 2:3, b:c = 4:5,则 a:b:c = (  )', '8:12:15', ['2:4:5', '6:12:15', '8:12:20'], '统一中间项 b 为 3 和 4 的最小公倍数 12。', 'a:b=8:12,b:c=12:15,所以 a:b:c=8:12:15。'],
      [4, '大圆半径是小圆半径的 3 倍,大圆面积是小圆面积的:(  )', '9 倍', ['3 倍', '6 倍', '12 倍'], '圆面积 S=πr² 与半径平方成正比。', '半径扩大 3 倍,面积扩大 3²=9 倍。'],
      [5, '从 1 到 100 的自然数中,既能被 2 整除又能被 3 整除的数有:(  )', '16 个', ['15 个', '17 个', '33 个'], '即求 100 以内 6 的倍数个数。', '100÷6=16 余 4,共有 16 个。'],
    ],
    'chn.extread': [
      [2, '《西游记》中孙悟空大闹天宫前被玉帝封为“弼马温”,主要负责:(  )', '在御马监照管天马', ['镇守南天门', '掌管蟠桃园', '炼制仙丹'], '结合《西游记》前七回情节回忆。', '“弼马温”是天庭御马监的养马小官。'],
      [3, '鲁迅在《朝花夕拾》中怀念童年保姆阿长的篇章是:(  )', '《阿长与〈山海经〉》', ['《从百草园到三味书屋》', '《藤野先生》', '《五猖会》'], '想一想阿长为小鲁迅买了哪本带图画的书。', '《阿长与〈山海经〉》深情怀念质朴善良的长妈妈。'],
      [3, '在科普阅读中,使用“据统计,地球海洋面积约占总面积的 71%”属于:(  )', '列数字', ['打比方', '作假设', '摹状貌'], '抓住句子中的精确百分比数字。', '用具体数据准确说明事物特征的方法叫列数字。'],
      [4, '《城南旧事》以小女孩英子的纯真视角写老北京往事,其作者是:(  )', '林海音', ['冰心', '萧红', '张爱玲'], '回想“爸爸的花儿落了”一文的作者。', '《城南旧事》是台湾女作家林海音的代表作。'],
      [4, '阅读散文时,“形散而神不散”中的“神”指的是:(  )', '贯穿全文的中心思想与情感线索', ['神话传说素材', '华丽的修辞手法', '文章的字数长度'], '区分“形”(材料结构)与“神”(立意情感)。', '“神”指凝聚全篇的中心主旨与情感脉络。'],
      [5, '《世说新语》记录魏晋名士风度与机智言谈,编撰者是南朝宋的:(  )', '刘义庆', ['司马迁', '干宝', '蒲松龄'], '回忆《咏雪》《陈太丘与友期行》的出处。', '《世说新语》由南朝宋临川王刘义庆组织编写。'],
    ],
    'eng.dialog': [
      [2, '— Excuse me, how can I get to the museum? — (  )', 'Go straight and turn left at the crossing.', ['I like museums.', 'It is Monday today.', 'Yes, I can.'], 'Someone is asking for directions.', '“Go straight and turn left at the crossing.” gives clear directions.'],
      [2, '— Would you like some orange juice? — (  )', 'Yes, please. That sounds great.', ['No, I am twelve.', 'I go by bus.', 'Here you are.'], 'Polite acceptance of a drink offer.', '“Yes, please. That sounds great.” politely accepts the offer.'],
      [3, '— How often do you play badminton? — (  )', 'Twice a week.', ['For two hours.', 'In two days.', 'Two kilometers.'], '“How often” asks about frequency.', '“Twice a week.” directly answers frequency.'],
      [3, '— I lost my school library card! — (  )', 'Don’t worry. Let’s ask the librarian for help.', ['Congratulations!', 'Have a nice trip!', 'You are welcome.'], 'Offer comfort and a practical suggestion.', '“Don’t worry. Let’s ask the librarian for help.” is supportive and helpful.'],
      [4, '— Shall we go cycling in Century Park this Sunday? — (  )', 'Good idea! What time shall we meet?', ['I went there yesterday.', 'Because it is sunny.', 'Never mind.'], 'Respond positively to a weekend suggestion.', '“Good idea! What time shall we meet?” agrees and moves the plan forward.'],
      [5, '— Thank you so much for showing me around Shanghai! — (  )', 'My pleasure. Hope you enjoyed the tour!', ['That’s right.', 'Never say that.', 'I am sorry to hear that.'], 'Polite response to “Thank you”.', '“My pleasure. Hope you enjoyed the tour!” is natural and polite.'],
    ],
    'eng.read': [
      [2, 'Read: "Tom gets up at 6:30 and walks to school in 15 minutes." How does Tom go to school?', 'On foot.', ['By subway.', 'By bike.', 'By school bus.'], 'Find the verb describing how he travels.', '“walks to school” means he goes to school on foot.'],
      [3, 'Read: "The library is open from 8:30 a.m. to 5:00 p.m. on weekdays, and closed on Mondays." When can you NOT visit it?', 'On Monday.', ['On Tuesday morning.', 'On Friday afternoon.', 'On Wednesday at 10 a.m.'], 'Check the closing day carefully.', 'The notice clearly says it is closed on Mondays.'],
      [3, 'Read: "Pandas mainly eat bamboo and spend up to 12 hours a day eating." What is pandas’ main food?', 'Bamboo.', ['Fish.', 'Apples.', 'Grasshoppers.'], 'Scan the sentence for “mainly eat”.', 'The passage states that pandas mainly eat bamboo.'],
      [4, 'Read: "Although it rained heavily, all the runners finished the race with smiles." What does this show about the runners?', 'They were determined and positive.', ['They gave up halfway.', 'They hated running.', 'The race was cancelled.'], 'Notice the contrast word “Although”.', 'Finishing with smiles despite heavy rain shows they were determined and positive.'],
      [4, 'Read: "Recycling one ton of paper saves about 17 trees and lots of water." What is the main purpose of this sentence?', 'To encourage people to recycle paper.', ['To explain how to cut trees.', 'To sell more paper.', 'To describe a forest fire.'], 'Think about the message behind the facts.', 'Listing the trees and water saved aims to encourage people to recycle paper.'],
      [5, 'Read: "A good map uses a scale, a legend, and a compass rose to help travelers read information quickly." What is a "legend" on a map?', 'A key that explains the symbols on the map.', ['An ancient story about heroes.', 'The price of the map.', 'The name of the traveler.'], 'Infer meaning from the map context.', 'In geography, a map legend is a key that explains the symbols on the map.'],
    ],
    'poem.apprec': [
      [2, '“春风又绿江南岸”中“绿”字历来被赞为炼字典范,因为它:(  )', '化形容词为动词,写出春风吹拂生机勃发的动态', ['说明江南只有绿色', '只是为了凑足七个字', '表示时间已经到了夏天'], '体会“绿”字带给画面的动态感。', '“绿”用作动词“吹绿”,生动展现春回大地的盎然生机。'],
      [3, '“海内存知己,天涯若比邻”一改传统送别诗的悲戚,展现出:(  )', '豁达乐观的胸襟与真挚深厚的友情', ['对远行之路的恐惧', '思乡落泪的伤感', '对官场的抱怨'], '对比“劝君更尽一杯酒”的依依不舍与王勃的气度。', '王勃以辽阔空间感写出真挚友情不受距离阻隔的豁达豪情。'],
      [3, '“日出江花红胜火,春来江水绿如蓝”主要运用了哪两种修辞?', '比喻与对偶', ['反问与设问', '夸张与排比', '拟人与借代'], '看“红胜火”“绿如蓝”的句式与比拟。', '两句工整对仗,且把江花比火、江水比蓝草,是比喻与对偶。'],
      [4, '“竹外桃花三两枝,春江水暖鸭先知”以鸭子戏水写春暖,体现了:(  )', '敏锐细腻的生活观察与以小见大的诗心', ['鸭子比人更聪明', '桃花只在冬天开放', '诗人不会游泳'], '思考苏轼如何把抽象的“春暖”写得可感。', '通过鸭子率先感知水温回暖的细节,巧妙传递早春气息。'],
      [4, '“采菊东篱下,悠然见南山”中用“见”而不用“望”,妙在:(  )', '表现无意间抬头与山景相遇的恬淡自然', ['说明南山离得很近', '因为诗人视力不好', '表示刻意去寻找南山'], '比较“望”(有意远看)与“见”(无意映入眼帘)。', '“见”写出诗人不经意间物我两忘、悠然自得的超脱心境。'],
      [5, '古诗中“折柳”常用来寄托离别之情,主要因为“柳”与何字谐音且枝条柔长?', '“留”字,寓含挽留不舍之意', ['“流”字,表示流水无情', '“六”字,表示六月告别', '“游”字,表示外出旅游'], '联想汉唐长安灞桥折柳送别的典故。', '“柳”与“留”谐音,折柳相赠寄托依依惜别与挽留深情。'],
    ],
    'poem.famous': [
      [2, '下列诗句中,描写“荷花”意象的是:(  )', '接天莲叶无穷碧,映日荷花别样红', ['墙角数枝梅,凌寒独自开', '待到重阳日,还来就菊花', '竹喧归浣女,莲动下渔舟'], '直接寻找明确赞美夏日荷塘的名句。', '杨万里《晓出净慈寺送林子方》以浓烈色彩绘西湖荷花。'],
      [2, '“读书破万卷”的下一句是:(  )', '下笔如有神', ['书中自有黄金屋', '更上一层楼', '绝知此事要躬行'], '杜甫《奉赠韦左丞丈二十二韵》名句。', '“读书破万卷,下笔如有神”强调厚积薄发。'],
      [3, '下列诗句中,与“月亮”有关的是:(  )', '海上生明月,天涯共此时', ['大漠孤烟直,长河落日圆', '两个黄鹂鸣翠柳,一行白鹭上青天', '白日依山尽,黄河入海流'], '在选项中找“月”字飞花令。', '张九龄名句“海上生明月,天涯共此时”咏明月寄相思。'],
      [4, '朱熹《观书有感》中“问渠那得清如许”紧接的哲理名句是:(  )', '为有源头活水来', ['半亩方塘一鉴开', '天光云影共徘徊', '万紫千红总是春'], '朱熹《观书有感》借方塘喻不断读书汲取新知。', '“为有源头活水来”比喻持续学习才能保持思想澄明。'],
      [4, '“纸上得来终觉浅”的下一句是:(  )', '绝知此事要躬行', ['古人学问无遗力', '少壮工夫老始成', '读书须用意'], '陆游教导儿子学习不仅要看书,更要亲身实践。', '“绝知此事要躬行”强调实践出真知。'],
      [5, '“千磨万击还坚劲,任尔东西南北风”借哪种植物咏志?', '竹子', ['青松', '寒梅', '秋菊'], '郑燮(郑板桥)《竹石》诗题即点明对象。', '《竹石》借岩缝翠竹赞颂坚韧不拔的骨气。'],
    ],
  },

  g6b: {
    'math.think': [
      [2, '数轴上到点 -2 的距离等于 5 的点所表示的数是:(  )', '3 或 -7', ['3', '-7', '5 或 -5'], '注意数轴上左右两侧各有一个点。', '-2+5=3,-2-5=-7,所以是 3 或 -7。'],
      [3, '若 |x - 3| + (y + 2)² = 0,则 x + y 的值为:(  )', '1', ['5', '-1', '-5'], '绝对值与平方数均为非负数,和为 0 则各自为 0。', 'x=3,y=-2,因此 x+y=3+(-2)=1。'],
      [3, '按规律填数:-1, 2, -4, 8, -16, (  )', '32', ['-32', '24', '-24'], '观察相邻两项的倍数关系。', '后一项是前一项的 -2 倍,(-16)×(-2)=32。'],
      [4, '若关于 x 的方程 2x - m = 4 的解是 x = 3,则 m = (  )', '2', ['10', '-2', '6'], '把 x=3 代入方程求 m。', '2×3 - m = 4 ⇒ 6 - m = 4 ⇒ m = 2。'],
      [4, '不等式 3x - 5 < 7 的正整数解共有:(  )', '3 个', ['4 个', '2 个', '5 个'], '先解出 x 的取值范围再数正整数。', '3x < 12 ⇒ x < 4,正整数解为 1、2、3,共 3 个。'],
      [5, '钟面上 3 点 30 分时,时针与分针所成的较小角是:(  )', '75°', ['90°', '60°', '80°'], '3:30 时分针指 6(180°),时针在 3 和 4 正中间(105°)。', '180° - 105° = 75°。'],
    ],
    'chn.extread': [
      [2, '老舍名著《骆驼祥子》里,人力车夫祥子毕生最执着的梦想是:(  )', '拥有一辆属于自己的洋车', ['当上车厂老板', '去南方做生意', '考取大学'], '回忆老舍笔下人力车夫祥子三起三落的人生。', '祥子一生拼命拉车,最大的梦想是买一辆属于自己的洋车。'],
      [3, '《海底两万里》中率领“诺第留斯号”潜艇遨游海底的船长是:(  )', '尼摩船长', ['阿龙纳斯教授', '康塞尔', '尼德·兰'], '儒勒·凡尔纳科幻名著中的神秘人物。', '尼摩船长设计并驾驶“诺第留斯号”潜艇。'],
      [3, '“学而不思则罔,思而不学则殆”告诉我们学习应当:(  )', '把读书学习与独立思考结合起来', ['只要埋头背书即可', '光想不学更省力', '每天只学一小时'], '理解“罔”(迷茫)与“殆”(疑惑危险)。', '孔子强调学与思相辅相成、缺一不可。'],
      [4, '在记叙文写作中,把结局或高潮提前到开头来写,这种叙事顺序叫:(  )', '倒叙', ['顺叙', '插叙', '补叙'], '区分顺叙、倒叙、插叙的特点。', '先写结果或高潮再追述起因经过,能制造悬念,叫倒叙。'],
      [4, '《木兰诗》中“东市买骏马,西市买鞍鞯,南市买辔头,北市买长鞭”用了什么手法?', '排比与互文', ['设问与反问', '比喻与象征', '拟人与借代'], '四句并非分别在四个集市各买一样,而是走遍各处置办战具。', '句子结构整齐成排比,语义相互补充叫互文。'],
      [5, '“但手熟尔”出自欧阳修《卖油翁》,其中“尔”的意思是:(  )', '罢了(而已)', ['你', '如此', '耳朵'], '联系“无他,但手熟尔”的语气词用法。', '“尔”在此处作句末语气词,相当于“罢了”。'],
    ],
    'eng.dialog': [
      [2, '— What is the weather like in Shanghai in autumn? — (  )', 'It is usually cool and sunny.', ['It is autumn.', 'I like spring best.', 'Yes, it does.'], 'Describe the weather clearly.', '“It is usually cool and sunny.” directly describes autumn weather.'],
      [2, '— May I speak to Mr. Wang, please? — (  )', 'Hold on, please. I will call him.', ['Yes, I am.', 'He is tall.', 'See you tomorrow.'], 'Standard telephone English response.', '“Hold on, please. I will call him.” is proper phone etiquette.'],
      [3, '— How long does it take to get to Nanjing by high-speed train? — (  )', 'About one and a half hours.', ['About 300 kilometers.', 'At 8 o’clock.', 'Once a month.'], '“How long” asks about duration.', '“About one and a half hours.” answers the travel duration.'],
      [3, '— I’m sorry I broke your pencil case. — (  )', 'Never mind. It’s nothing serious.', ['You’re welcome.', 'That’s a good idea.', 'No problem, thank you.'], 'Accept an apology kindly.', '“Never mind. It’s nothing serious.” politely accepts an apology.'],
      [4, '— What do you think of our new science lab? — (  )', 'It’s modern and very well equipped!', ['It is on the third floor.', 'We have science on Tuesday.', 'Yes, I think so.'], '“What do you think of…” asks for an opinion.', '“It’s modern and very well equipped!” shares a clear opinion.'],
      [5, '— Would you mind if I open the window? — (  )', 'Not at all. Go ahead.', ['Yes, please open it.', 'No, you can’t.', 'I mind it very much, go ahead.'], 'In English, “Not at all” means you do NOT mind.', '“Not at all. Go ahead.” politely grants permission.'],
    ],
    'eng.read': [
      [2, 'Read: "Water freezes at 0°C and boils at 100°C at sea level." At what temperature does water turn into ice?', '0°C.', ['100°C.', '50°C.', '37°C.'], '“freeze” means turning into ice.', 'The sentence states water freezes at 0°C.'],
      [3, 'Read: "Unlike sharks, dolphins are mammals and must come to the surface to breathe air." Why do dolphins come to the surface?', 'To breathe air.', ['To sleep on rocks.', 'To hide from sharks.', 'To drink fresh water.'], 'Locate the reason after “must come to the surface”.', 'Dolphins are mammals, so they must surface to breathe air.'],
      [3, 'Read: "The museum offers free entry for students under 16 with a student ID." Who can enter for free?', 'A 13-year-old student with a student ID.', ['A 20-year-old college student.', 'Any adult on Sunday.', 'A 14-year-old without an ID.'], 'Check BOTH conditions: under 16 AND student ID.', 'Only a student under 16 carrying a student ID meets both conditions.'],
      [4, 'Read: "Solar panels turn sunlight directly into electricity without producing smoke." What is one advantage of solar power?', 'It is clean and produces no smoke.', ['It works best at midnight.', 'It needs coal to run.', 'It makes loud noise.'], 'Focus on the phrase “without producing smoke”.', 'Solar power is clean because it generates electricity without producing smoke.'],
      [4, 'Read: "When Lisa first joined the choir, she was shy. After a term of practice, she sang a solo confidently." How did Lisa change?', 'She became much more confident.', ['She quit the choir.', 'She lost her voice.', 'She became shyer.'], 'Compare her beginning state (“shy”) and ending state (“confidently”).', 'Through practice, Lisa grew from shy to much more confident.'],
      [5, 'Read: "Many migratory birds fly thousands of kilometers each autumn to find warmer weather and enough food." Why do these birds migrate?', 'To seek warmer climates and food.', ['To escape summer heat.', 'To learn how to swim.', 'To build nests on ice.'], 'Look for the “to find…” purpose phrase.', 'They fly south to seek warmer climates and food.'],
    ],
    'poem.apprec': [
      [2, '“忽如一夜春风来,千树万树梨花开”用梨花比喻雪花,突出塞外雪景的:(  )', '洁白繁盛、壮美新奇', ['寒冷凄惨', '稀疏零落', '炎热干燥'], '感受岑参奇崛浪漫的想象力。', '以春风梨花喻大雪压枝,化寒为暖,极具壮美新奇之感。'],
      [3, '“会当凌绝顶,一览众山小”展现了青年杜甫怎样的精神风貌?', '不怕困难、勇攀高峰的远大抱负', ['害怕登高望远', '厌倦山水风景', '慨叹岁月流逝'], '品味“会当”(一定要)的坚定语气。', '这两句表现诗人昂扬向上、敢于登顶俯瞰一切的宏伟志向。'],
      [3, '“沉舟侧畔千帆过,病树前头万木春”蕴含的哲理是:(  )', '新事物必将取代旧事物,未来充满生机', ['船破了就不能修', '春天树叶都会枯萎', '往事不堪回首'], '体会刘禹锡在逆境中的豁达胸怀。', '以沉舟与千帆、病树与万木对比,阐明生生不息、新陈代谢的哲理。'],
      [4, '“黑云翻墨未遮山,白雨跳珠乱入船”中“跳珠”一词的妙处在于:(  )', '既写出雨点晶莹圆润的形态,又写出落船弹跳的动感', ['说明船上撒了珍珠', '表示雨下得很温柔', '形容湖水静止不动'], '从视觉与动态两方面赏析“跳珠”。', '把急雨比作跳跃的珍珠,形神兼备地写出夏日骤雨的急促欢快。'],
      [4, '“落红不是无情物,化作春泥更护花”常用来赞美:(  )', '无私奉献、甘为人梯的精神', ['花朵凋谢很可惜', '春天应该多浇水', '远离尘世的隐居'], '龚自珍以落花自喻,辞官仍心系国家育才。', '落花化泥滋养新花,象征无私奉献、薪火相传的高尚情操。'],
      [5, '“大漠孤烟直,长河落日圆”被王国维赞为“千古壮观”,其构图美在于:(  )', '以“直”“圆”极简线条勾勒苍茫雄浑的边塞空间', ['只写了沙漠没有写水', '色彩非常鲜艳繁复', '运用了大量拟声词'], '思考几何线条与大漠辽阔背景的映衬。', '“直”见荒漠无风的孤寂,“圆”见长河落日的浑厚,构图极富立体感。'],
    ],
    'poem.famous': [
      [2, '“少壮不努力”的下一句是:(  )', '老大徒伤悲', ['白首方悔读书迟', '一寸光阴一寸金', '花有重开日'], '出自汉乐府《长歌行》。', '“少壮不努力,老大徒伤悲”劝诫少年珍惜韶华。'],
      [2, '“长风破浪会有时”的下一句是:(  )', '直挂云帆济沧海', ['行路难,多歧路', '天生我材必有用', '欲渡黄河冰塞川'], '李白《行路难》中最鼓舞人心的结尾名句。', '“直挂云帆济沧海”抒发冲破阻碍实现理想的豪情。'],
      [3, '下列诗句中,带有“风”字飞花令的是:(  )', '随风潜入夜,润物细无声', ['明月松间照,清泉石上流', '春眠不觉晓,处处闻啼鸟', '日照香炉生紫烟,遥看瀑布挂前川'], '寻找含“风”字的诗句。', '杜甫《春夜喜雨》“随风潜入夜,润物细无声”写春风春雨。'],
      [4, '“不畏浮云遮望眼”的下一句是:(  )', '自缘身在最高层', ['只缘身在此山中', '飞来山上千寻塔', '闻说鸡鸣见日升'], '注意区分王安石《登飞来峰》与苏轼《题西林壁》。', '“自缘身在最高层”比喻站得高看得远,不怕奸邪浮云蒙蔽。'],
      [4, '“山重水复疑无路”的下一句是:(  )', '柳暗花明又一村', ['箫鼓追随春社近', '衣冠简朴古风存', '莫笑农家腊酒浑'], '陆游《游山西村》写绝境逢生的哲理名句。', '“柳暗花明又一村”既写山村风光,也喻困境中迎来转机。'],
      [5, '“先天下之忧而忧,后天下之乐而乐”出自哪位北宋名臣的名篇?', '范仲淹《岳阳楼记》', ['欧阳修《醉翁亭记》', '苏轼《记承天寺夜游》', '王安石《伤仲永》'], '回想“岳阳楼”与忧乐情怀。', '出自范仲淹《岳阳楼记》,展现以天下为己任的崇高胸怀。'],
    ],
  },

  g7: {
    'math.think': [
      [2, '若 a + b = 5, ab = 6,则 a² + b² 的值为:(  )', '13', ['25', '19', '11'], '利用完全平方公式变形:a²+b²=(a+b)²-2ab。', '5² - 2×6 = 25 - 12 = 13。'],
      [3, '计算 99² - 1 的最简便结果是:(  )', '9800', ['9900', '9801', '9700'], '把 1 看成 1²,用平方差公式。', '(99+1)(99-1)=100×98=9800。'],
      [3, '已知 2ᵐ = 3, 2ⁿ = 5,则 2ᵐ⁺ⁿ = (  )', '15', ['8', '35', '125'], '逆用同底数幂乘法法则:aᵐ⁺ⁿ = aᵐ·aⁿ。', '2ᵐ⁺ⁿ = 2ᵐ×2ⁿ = 3×5 = 15。'],
      [4, '若分式 (x² - 9)/(x - 3) 的值为 0,则 x 等于:(  )', '-3', ['3', '3 或 -3', '9'], '分式为 0 需同时满足分子为 0 且分母不为 0。', 'x²-9=0 得 x=±3,又 x-3≠0,故 x=-3。'],
      [4, '若多项式 x² + kx + 16 是一个完全平方式,则 k = (  )', '±8', ['8', '-8', '±4'], '注意完全平方式中间项正负皆可。', '(x±4)²=x²±8x+16,所以 k=±8。'],
      [5, '若 x + 1/x = 4,则 x² + 1/x² 的值为:(  )', '14', ['16', '18', '12'], '将已知等式两边平方:(x+1/x)²=x²+2+1/x²。', 'x²+1/x²=4²-2=14。'],
    ],
    'chn.extread': [
      [2, '《儒林外史》通过刻画范进、严监生等人物,深刻讽刺了:(  )', '封建科举制度对读书人的毒害', ['古代航海探险的艰难', '农民起义的过程', '边塞战争的残酷'], '回想“范进中举”喜极而疯的经典情节。', '吴敬梓《儒林外史》以辛辣讽刺揭露科举制度下世态炎凉。'],
      [3, '《钢铁是怎样炼成的》主人公保尔·柯察金在双目失明、全身瘫痪后,仍坚持:(  )', '以文学创作为武器重新投入战斗', ['放弃一切理想', '移民国外经商', '隐居海岛'], '回想奥斯特洛夫斯基的自传体名著。', '保尔克服病痛口述创作小说,展现了钢铁般的革命意志。'],
      [3, '在议论文阅读中,“举出爱迪生历经上千次失败仍发明电灯”属于:(  )', '举例论证', ['比喻论证', '道理论证', '对比论证'], '看论据形式是具体人物事例。', '列举典型事实证明论点的方法叫举例论证。'],
      [4, '《孙权劝学》中“士别三日,即更刮目相待”赞叹的是谁的飞速进步?', '吕蒙', ['鲁肃', '周瑜', '诸葛亮'], '孙权劝东吴大将吕蒙读书后,鲁肃对其刮目相看。', '吕蒙听从孙权劝告勤学苦读,令鲁肃惊叹“非复吴下阿蒙”。'],
      [4, '《水浒传》中“智取生辰纲”的核心谋划者是“智多星”:(  )', '吴用', ['宋江', '林冲', '武松'], '晁盖、吴用等七星在黄泥冈设下妙计。', '“智多星”吴用巧借卖酒枣商身份智取生辰纲。'],
      [5, '《陋室铭》中“无丝竹之乱耳,无案牍之劳形”的“丝竹”运用了什么修辞?', '借代(代指奏乐的声音)', ['比喻', '夸张', '反问'], '“丝”指弦乐器,“竹”指管乐器,合指音乐。', '用乐器材质代指音乐,属于借代修辞。'],
    ],
    'eng.dialog': [
      [2, '— Have you ever visited the Shanghai Science and Technology Museum? — (  )', 'Yes, I went there with my class last year.', ['Yes, I will go tomorrow.', 'No, I am visiting it.', 'I like science very much.'], 'Answer a present perfect experience question naturally.', '“Yes, I went there with my class last year.” confirms and gives detail.'],
      [2, '— I have a sore throat and a cough. — (  )', 'You’d better drink warm water and see a doctor.', ['That sounds exciting!', 'Good luck with your exam!', 'Happy birthday!'], 'Give caring medical advice.', '“You’d better drink warm water and see a doctor.” fits the situation.'],
      [3, '— Could you tell me where the nearest subway station is? — (  )', 'Sure, it’s just two blocks down this street.', ['Yes, I could.', 'It takes five yuan.', 'I go to school by subway.'], 'Answer a polite indirect question with location info.', '“Sure, it’s just two blocks down this street.” politely gives the location.'],
      [3, '— I’m nervous about the English speech contest tomorrow. — (  )', 'Take a deep breath. You’ve practiced so well!', ['You will probably fail.', 'Forget about it.', 'Why did you join it?'], 'Offer encouragement before a contest.', '“Take a deep breath. You’ve practiced so well!” builds confidence.'],
      [4, '— What was your brother doing when the rainstorm began? — (  )', 'He was fixing his model plane in the study.', ['He fixes model planes.', 'He has fixed it.', 'He will fix it tomorrow.'], 'Match the past continuous tense of the question.', '“He was fixing his model plane in the study.” uses past continuous accurately.'],
      [5, '— In my opinion, reading paper books is better for our eyes than screens. — (  )', 'I agree with you. Paper books also help me focus.', ['I don’t know where the library is.', 'You are welcome.', 'How much is the book?'], 'Respond meaningfully to an opinion.', '“I agree with you. Paper books also help me focus.” engages with the viewpoint.'],
    ],
    'eng.read': [
      [2, 'Read: "The Yangtze River is the longest river in China and the third longest in the world." Where does the Yangtze River rank worldwide?', 'Third longest.', ['Longest.', 'Second longest.', 'Fourth longest.'], 'Find the superlative phrase for “in the world”.', 'It is the third longest river in the world.'],
      [3, 'Read: "If you mix blue and yellow paint, you get green; if you mix red and blue, you get purple." What color do red and blue make?', 'Purple.', ['Green.', 'Orange.', 'Brown.'], 'Read the second clause carefully.', 'Mixing red and blue paint produces purple.'],
      [3, 'Read: "Every Friday afternoon, students in the Eco Club sort plastic bottles and turn old T-shirts into shopping bags." What is the Eco Club’s goal?', 'To reduce waste and protect the environment.', ['To sell new T-shirts.', 'To organize basketball matches.', 'To teach cooking skills.'], 'Connect sorting bottles and reusing clothes to environmental care.', 'Reusing and sorting materials aims to reduce waste and protect the environment.'],
      [4, 'Read: "Even though the hike was steep and tiring, the sunrise at the summit made every step worthwhile." What does "worthwhile" mean here?', 'Worth the time and effort spent.', ['Too dangerous to try.', 'Easy and boring.', 'Completely wasted.'], 'Use context: the beautiful sunrise rewarded their hard hike.', '“worthwhile” means worth the time and effort spent.'],
      [4, 'Read: "Scientists found that getting 8 to 9 hours of sleep helps teenagers remember new knowledge much better." What does the study suggest?', 'Enough sleep improves memory and learning.', ['Staying up late boosts grades.', 'Teenagers need only 5 hours of sleep.', 'Memory has nothing to do with sleep.'], 'Summarize the link between sleep and remembering knowledge.', 'The finding shows enough sleep improves memory and learning.'],
      [5, 'Read: "Rather than giving up after her robot failed twice, Maya studied the sensor logs and rebuilt the code until it won first prize." What quality led to Maya’s success?', 'Perseverance and problem-solving.', ['Pure luck without effort.', 'Copying someone else’s robot.', 'Ignoring the test results.'], 'Notice how she analyzed logs and persisted after failure.', 'Maya succeeded through perseverance and problem-solving.'],
    ],
    'poem.apprec': [
      [2, '“木兰当户织”到“万里赴戎机”,《木兰诗》塑造了花木兰怎样的形象?', '既勤劳孝顺又英勇无畏的巾帼英雄', ['贪恋高官厚禄的将领', '只爱华丽衣裳的少女', '胆小怕事的书生'], '综合木兰替父从军、建功辞官的完整情节。', '木兰既有女儿柔情孝心,又有保家卫国的英雄气概。'],
      [3, '“谁家玉笛暗飞声,散入春风满洛城”借夜间悠扬笛声抒发了李白:(  )', '客居他乡、闻笛触发的浓浓思乡之情', ['对洛阳繁华的赞美', '想学习吹笛子的愿望', '对春风太大的抱怨'], '联系后两句“此夜曲中闻折柳,何人不起故园情”。', '《折杨柳》笛曲勾起游子深沉的思乡怀亲之情。'],
      [3, '“草树知春不久归,百般红紫斗芳菲”运用了哪种主要修辞?', '拟人', ['夸张', '反问', '借代'], '看“知”“斗”赋予草木以人的情感与动作。', '韩愈赋予花草树木珍惜春光、争奇斗艳的拟人情态。'],
      [4, '“念天地之悠悠,独怆然而涕下”表现了陈子昂在幽州台上:(  )', '生不逢时、怀才不遇的深沉孤独与历史苍茫感', ['登高欣赏风景的喜悦', '因迷路而焦急哭泣', '思念童年玩伴'], '将宇宙之永恒辽阔与个人之渺小孤寂对照品味。', '俯仰古今,抒发报国无门、知音难觅的悲壮孤愤。'],
      [4, '“造化钟神秀,阴阳割昏晓”中“割”字炼字极精,突出泰山:(  )', '高大巍峨,将山南山北分隔出明暗两个世界', ['山路非常狭窄锋利', '山上有许多石头', '天气变化很快'], '品味“割”字如刀切般的磅礴力量感。', '“割”字极写泰山参天耸立、遮天蔽日的雄伟气势。'],
      [5, '“商女不知亡国恨,隔江犹唱后庭花”表面批评商女,实则讽刺:(  )', '沉溺享乐、不顾国家危亡的晚唐权贵', ['歌女唱功不够好', '秦淮河水太浅', '酒楼生意太清淡'], '结合晚唐背景体会杜牧曲折深沉的讽喻。', '诗句借商女之口,辛辣抨击醉生梦死的统治阶层。'],
    ],
    'poem.famous': [
      [2, '“深林人不知”的下一句是:(  )', '明月来相照', ['独坐幽篁里', '弹琴复长啸', '空山不见人'], '王维《竹里馆》写清幽淡雅的月夜竹林。', '“深林人不知,明月来相照”把明月当知己,意境空灵。'],
      [2, '“可怜夜半虚前席”的下一句是:(  )', '不问苍生问鬼神', ['宣室求贤访逐臣', '贾生才调更无伦', '一封朝奏九重天'], '李商隐《贾生》讽刺汉文帝不问民生疾苦。', '“不问苍生问鬼神”辛辣讽刺统治者舍本逐末。'],
      [3, '下列诗句中,描绘“秋景”的是:(  )', '晴空一鹤排云上,便引诗情到碧霄', ['乱花渐欲迷人眼,浅草才能没马蹄', '小荷才露尖尖角,早有蜻蜓立上头', '孤舟蓑笠翁,独钓寒江雪'], '刘禹锡《秋词》反传统悲秋而颂秋高气爽。', '“晴空一鹤排云上,便引诗情到碧霄”描绘明丽豪迈的秋景。'],
      [4, '“斯是陋室”的下一句是:(  )', '惟吾德馨', ['山不在高', '水不在深', '谈笑有鸿儒'], '刘禹锡《陋室铭》统领全篇的主旨句。', '“斯是陋室,惟吾德馨”点明屋陋而德馨的高洁志趣。'],
      [4, '“出淤泥而不染”的下一句是:(  )', '濯清涟而不妖', ['中通外直', '不蔓不枝', '香远益清'], '周敦颐《爱莲说》赞颂莲花洁身自好。', '“出淤泥而不染,濯清涟而不妖”成为君子高洁品格的千古写照。'],
      [5, '“政入万山围子里,一山放出一山拦”蕴含的处世哲理是:(  )', '战胜一个困难后还会有新困难,不可骄傲松懈', ['山路风景永远相同', '爬山最好不要进山谷', '只要翻过第一座山就结束了'], '杨万里《过松源晨炊漆公店》写人生与事业常有新挑战。', '告诫人们面对顺境与困难都应做好心理准备、迎难而上。'],
    ],
  },

  g7b: {
    'math.think': [
      [2, '若 √(x - 2) 在实数范围内有意义,则 x 的取值范围是:(  )', 'x ≥ 2', ['x > 2', 'x ≤ 2', 'x ≠ 2'], '算术平方根的被开方数必须是非负数。', 'x - 2 ≥ 0 ⇒ x ≥ 2。'],
      [3, '在平行线间,若同旁内角之比为 2:3,则较小的角是:(  )', '72°', ['108°', '60°', '90°'], '两直线平行,同旁内角互补(和为 180°)。', '180° × 2/(2+3) = 72°。'],
      [3, '等腰三角形的一个内角为 100°,则它的底角是:(  )', '40°', ['100°', '50°', '80°'], '100° 只能是顶角,否则内角和超过 180°。', '底角 = (180° - 100°) ÷ 2 = 40°。'],
      [4, '点 P(a, -3) 与点 Q(4, b) 关于 x 轴对称,则 a + b = (  )', '7', ['1', '-7', '-1'], '关于 x 轴对称的点横坐标相同、纵坐标互为相反数。', 'a=4,b=3,故 a+b=7。'],
      [4, '一个多边形的内角和是 720°,它是:(  )', '六边形', ['五边形', '七边形', '八边形'], '用公式 (n - 2)×180° = 720°。', 'n - 2 = 4 ⇒ n = 6,是六边形。'],
      [5, '已知三角形两边长为 5 和 9,第三边长为偶数,则第三边长共有几种可能?', '4 种', ['3 种', '5 种', '6 种'], '由三角形三边关系得 4 < c < 14。', '在 4 与 14 之间的偶数有 6、8、10、12,共 4 种。'],
    ],
    'chn.extread': [
      [2, '《昆虫记》被誉为“昆虫的史诗”,其作者是法国昆虫学家:(  )', '法布尔', ['达尔文', '凡尔纳', '雨果'], '记住用文学笔调记录蝉、螳螂、圣甲虫生活的科学家。', '法布尔耗费毕生心血观察昆虫,写成科学文学巨著《昆虫记》。'],
      [3, '《红星照耀中国》客观报道中国共产党与红军长征事迹,作者是美国记者:(  )', '埃德加·斯诺', ['海明威', '马克·吐温', '杰克·伦敦'], '又称《西行漫记》,1936 年深入陕北苏区采访。', '埃德加·斯诺以纪实笔触向世界真实展现了红色中国。'],
      [3, '“欲穷千里目,更上一层楼”与“不畏浮云遮望眼,自缘身在最高层”共同体现:(  )', '站位越高、眼界越广的哲理', ['对寒冷冬天的赞美', '离别朋友的悲伤', '思念家乡的孤寂'], '比较两首登高诗蕴含的共同人生启迪。', '两句都以登高望远比喻只有提升境界才能看得更远更清。'],
      [4, '阅读新闻消息时,用简明文字概括核心事实、通常位于正文第一段的是:(  )', '导语', ['标题', '背景', '结语'], '回想新闻结构“倒金字塔”的五部分。', '导语紧承标题,用最精炼的语言点出新闻最核心的事实。'],
      [4, '《三峡》中“虽乘奔御风,不以疾也”的“奔”词类活用作:(  )', '名词,指飞奔的骏马', ['动词,跑步', '形容词,迅速', '副词,立刻'], '与后面的“御风”并列理解。', '“奔”本为动词,此处活用为名词,指飞奔的马。'],
      [5, '《愚公移山》中智叟讥笑愚公,作者借二者对比突出的主题是:(  )', '只要志向坚定、持之以恒,就能克服看似不可能的困难', ['搬家比挖山更聪明', '老人不适合体力劳动', '自然规律无法认识'], '体会寓言歌颂中华民族百折不挠的奋斗精神。', '对比智叟的短视与愚公的远见恒心,赞扬锲而不舍的精神。'],
    ],
    'eng.dialog': [
      [2, '— Which club do you want to join, the Robotics Club or the Drama Club? — (  )', 'I prefer the Robotics Club because I love coding.', ['Yes, I do.', 'Both of them are Mondays.', 'No, I don’t like clubs.'], 'Choose between the two options and give a brief reason.', '“I prefer the Robotics Club because I love coding.” answers clearly.'],
      [2, '— How was your school trip to Chongming Island? — (  )', 'It was fantastic! We saw so many migratory birds.', ['We went by bus.', 'It is an island.', 'Next Friday.'], 'Share your feeling and highlight of the trip.', '“It was fantastic! We saw so many migratory birds.” fits naturally.'],
      [3, '— You look tired. What happened? — (  )', 'I stayed up late preparing for the math presentation.', ['I am fine, thank you.', 'It is sunny outside.', 'Congratulations!'], 'Explain the reason for looking tired.', '“I stayed up late preparing for the math presentation.” directly explains why.'],
      [3, '— Do you mind helping me carry these science textbooks? — (  )', 'Of course not! I’d be glad to help.', ['Yes, I’d love to.', 'No, I am busy.', 'Never mind.'], 'Remember: “Of course not” means “I don’t mind, I will help”.', '“Of course not! I’d be glad to help.” is polite and accurate.'],
      [4, '— What should we do to make our classroom greener? — (  )', 'We can reuse scrap paper and turn off lights when leaving.', ['The classroom is big.', 'Green is my favorite color.', 'We have six classes a day.'], 'Offer practical eco-friendly ideas.', 'Reusing paper and saving electricity are concrete green actions.'],
      [5, '— I didn’t get the highest score this time, even though I tried hard. — (  )', 'Progress matters more than perfection. You’ve already improved!', ['You should stop trying.', 'Scores are everything.', 'That’s too bad, give up.'], 'Encourage a growth mindset.', '“Progress matters more than perfection. You’ve already improved!” is supportive.'],
    ],
    'eng.read': [
      [2, 'Read: "The bridge was built in 1991 and connects Pudong with Puxi across the Huangpu River." What does the bridge connect?', 'Pudong and Puxi.', ['Shanghai and Beijing.', 'Two mountains.', 'An island and a desert.'], 'Find the two places after “connects”.', 'The bridge connects Pudong with Puxi.'],
      [3, 'Read: "Bees dance in a figure-eight pattern to tell other bees the direction and distance of flowers." Why do bees do this dance?', 'To share the location of flowers.', ['To celebrate spring.', 'To frighten birds away.', 'To keep warm in winter.'], 'Read the purpose phrase “to tell other bees…”.', 'Their dance communicates the direction and distance of flowers.'],
      [3, 'Read: "Before entering the chemistry lab, students must put on safety goggles and tie back long hair." Which rule is mentioned?', 'Wearing safety goggles.', ['Bringing snacks inside.', 'Running between tables.', 'Leaving goggles at home.'], 'Check the exact safety rules listed.', 'Students must put on safety goggles before entering.'],
      [4, 'Read: "Public libraries are no longer just quiet rooms for books; many now offer 3D printers, coding classes, and study pods." What is the main idea?', 'Modern public libraries provide diverse learning resources beyond books.', ['Libraries no longer keep paper books.', '3D printers are banned in libraries.', 'Libraries are always noisy now.'], 'Look at the contrast “no longer just…; many now offer…”.', 'The passage highlights how modern libraries offer diverse learning resources.'],
      [4, 'Read: "The experiment failed on Monday, so the team changed only one variable on Tuesday and got a clear result." Why did they change only one variable?', 'To know exactly what caused the change.', ['Because they ran out of time.', 'To make the lab messier.', 'Because they forgot the first test.'], 'Apply basic scientific fair-test logic.', 'Changing one variable at a time reveals exactly what caused the result.'],
      [5, 'Read: "Although bamboo looks like a tree, it is actually a giant grass that can grow up to 90 centimeters in a single day." Which statement is TRUE?', 'Bamboo is a fast-growing type of grass.', ['Bamboo is a slow-growing oak tree.', 'Bamboo only grows 90 cm per year.', 'Bamboo cannot grow in Asia.'], 'Check the exact botanical fact in the sentence.', 'Bamboo is actually a fast-growing giant grass.'],
    ],
    'poem.apprec': [
      [2, '“几处早莺争暖树,谁家新燕啄春泥”抓住早春景物特点,其中“争”“啄”二字写出:(  )', '禽鸟欢快忙碌、春意盎然的勃勃生机', ['春天天气十分寒冷', '鸟儿找不到食物', '西湖游人太少'], '体会动词赋予画面的生机与情趣。', '“争”写黄莺竞栖向阳枝,“啄”写春燕衔泥筑巢,充满生机。'],
      [3, '“大庇天下寒士俱欢颜”抒发了杜甫在自家茅屋破漏时仍怀有的:(  )', '推己及人、忧国忧民的博大仁爱胸怀', ['只想修好自家房子', '向邻居借钱的无奈', '羡慕富贵人家'], '体会杜甫“吾庐独破受冻死亦足”的崇高境界。', '从自身苦难推及天下寒士,展现诗圣忧国忧民的伟大情怀。'],
      [3, '“角声满天秋色里,塞上燕脂凝夜紫”运用丰富的色彩词,渲染了:(  )', '边塞激战的悲壮惨烈与凝重气氛', ['秋日丰收的喜庆', '江南水乡的柔美', '集市夜晚的热闹'], '李贺素以瑰丽奇峭的色彩著称。', '“燕脂”“夜紫”浓墨重彩地烘托出战场血战的悲壮氛围。'],
      [4, '“挥手自兹去,萧萧班马鸣”中借离群之马萧萧长鸣来写别情,属于:(  )', '借景抒情(以马鸣衬托依依惜别之情)', ['直抒胸臆', '托物言志', '反语讽刺'], '连马都不忍离群而长鸣,何况深情惜别的朋友。', '李白借班马悲鸣烘托挚友分别时的无限依恋。'],
      [4, '“曲径通幽处,禅房花木深”历来被赞为写景绝佳,营造的意境是:(  )', '幽静深邃、清雅脱俗', ['喧闹繁华', '雄浑豪迈', '悲凉凄惨'], '常建《题破山寺后禅院》以静谧佛境涤荡尘心。', '小径曲折、花木掩映,绘出远离尘嚣的清幽禅意。'],
      [5, '“安得广厦千万间”的“广厦”与“孤帆远影碧空尽”的“孤帆”分别体现:(  )', '理想寄托与以小见大的凝视深情', ['都是写江南春天', '都是描写战争场面', '都是讽刺权贵'], '体味杜甫的宏愿与李白目送挚友的绵长情意。', '前者托寄庇护苍生的宏愿,后者以目送孤帆尽头写尽深厚友情。'],
    ],
    'poem.famous': [
      [2, '“夕阳西下”的下一句是:(  )', '断肠人在天涯', ['枯藤老树昏鸦', '小桥流水人家', '古道西风瘦马'], '马致远《天净沙·秋思》点明主旨的结尾句。', '“断肠人在天涯”直抒游子漂泊天涯的思乡之苦。'],
      [2, '“海日生残夜”的下一句是:(  )', '江春入旧年', ['客路青山外', '行舟绿水前', '潮平两岸阔'], '王湾《次北固山下》写时序交替、新旧更迭的名联。', '“海日生残夜,江春入旧年”蕴含新生事物孕育于旧事物之中的哲理。'],
      [3, '下列诗句中,与“雪”有关的是:(  )', '柴门闻犬吠,风雪夜归人', ['明月别枝惊鹊,清风半夜鸣蝉', '接天莲叶无穷碧,映日荷花别样红', '乱花渐欲迷人眼,浅草才能没马蹄'], '寻找含“雪”字飞花令。', '刘长卿《逢雪宿芙蓉山主人》绘风雪归人之景。'],
      [4, '“苔痕上阶绿”的下一句是:(  )', '草色入帘青', ['谈笑有鸿儒', '往来无白丁', '可以调素琴'], '《陋室铭》写陋室环境清幽的名句。', '“苔痕上阶绿,草色入帘青”以“上”“入”化静为动。'],
      [4, '“夜阑卧听风吹雨”的下一句是:(  )', '铁马冰河入梦来', ['僵卧孤村不自哀', '尚思为国戍轮台', '王师北定中原日'], '陆游《十一月四日风雨大作》写梦中仍在沙场报国。', '“铁马冰河入梦来”展现诗人炽热不灭的爱国热忱。'],
      [5, '“人生自古谁无死,留取丹心照汗青”中“汗青”指代:(  )', '史册', ['青竹林', '战袍', '山峰'], '古人用火烤青竹简去水份再书写,故称汗青。', '“汗青”借指史书典籍,表达文天祥以死报国的赤胆忠心。'],
    ],
  },

  g8: {
    'math.think': [
      [2, '化简 √18 - √8 的结果是:(  )', '√2', ['√10', '2√2', '5√2'], '先化为最简二次根式:√18=3√2,√8=2√2。', '3√2 - 2√2 = √2。'],
      [3, '若一元二次方程 x² - 4x + k = 0 有两个相等的实数根,则 k = (  )', '4', ['2', '-4', '16'], '判别式 Δ = b² - 4ac = 0。', '(-4)² - 4k = 0 ⇒ 16 - 4k = 0 ⇒ k = 4。'],
      [3, '直角三角形两直角边分别为 5 和 12,则斜边上的中线长为:(  )', '6.5', ['13', '6', '8.5'], '先用勾股定理求斜边,再用斜边中线等于斜边一半。', '斜边为 √(5²+12²)=13,斜边中线长为 13÷2=6.5。'],
      [4, '反比例函数 y = -6/x 的图像位于第几象限?', '第二、四象限', ['第一、三象限', '第一、二象限', '第三、四象限'], '看比例系数 k = -6 < 0 的符号。', 'k < 0 时反比例函数图像分布在第二、四象限。'],
      [4, '若 x₁, x₂ 是方程 x² - 5x + 6 = 0 的两根,则 x₁² + x₂² = (  )', '13', ['25', '19', '37'], '用韦达定理:x₁+x₂=5, x₁x₂=6。', 'x₁²+x₂²=(x₁+x₂)²-2x₁x₂=25-12=13。'],
      [5, '在 Rt△ABC 中,∠C=90°,若 ∠A=30°,BC=4,则 AB 和 AC 分别为:(  )', 'AB=8, AC=4√3', ['AB=8, AC=4', 'AB=4√3, AC=8', 'AB=6, AC=2√3'], '30° 所对直角边等于斜边一半,再用勾股定理。', 'AB=2BC=8,AC=√(8²-4²)=4√3。'],
    ],
    'chn.extread': [
      [2, '《傅雷家书》以书信形式凝聚着傅雷对儿子傅聪的深情教诲,傅聪成为享誉世界的:(  )', '钢琴家', ['小提琴家', '建筑师', '物理学家'], '结合家书中大量关于音乐艺术修养与做人准则的叮嘱。', '傅聪是著名华人钢琴大师,《傅雷家书》是艺术与家教经典。'],
      [3, '《经典常谈》是哪位现代散文家、学者面向中学生普及中国传统经典的著作?', '朱自清', ['叶圣陶', '老舍', '巴金'], '回忆《背影》《春》的作者。', '朱自清撰写《经典常谈》,深入浅出介绍《说文解字》《诗经》《史记》等。'],
      [3, '《桃花源记》中“黄发垂髫,并怡然自乐”的“黄发”“垂髫”分别指代:(  )', '老人与小孩', ['农民与渔夫', '春天与秋天', '男人与女人'], '古人称高寿老人发白转黄为“黄发”,小孩垂发为“垂髫”。', '“黄发”代指老人,“垂髫”代指儿童,展现和平安乐的社会理想。'],
      [4, '《核舟记》细致描摹长不盈寸的桃核雕刻“大苏泛赤壁”,体现我国古代工匠的:(  )', '高超微雕技艺与精巧构思', ['造船速度很快', '喜欢吃桃子', '书法功底深厚'], '魏学洢按空间顺序说明核舟之奇巧。', '文章以准确说明赞叹古代民间艺人鬼斧神工的微雕艺术。'],
      [4, '《小石潭记》中柳宗元先“心乐之”,后感“凄神寒骨,悄怆幽邃”,情感转折源于:(  )', '被贬永州的孤寂悲凉心境在幽冷环境中再度涌现', ['突然下起了大雨', '同行的朋友走散了', '潭水里没有鱼'], '结合作者被贬永州写“永州八记”的身世背景。', '山水之乐只是暂时的,凄清环境触动了作者被贬失意的孤愤。'],
      [5, '《诗经》的表现手法“赋、比、兴”中,“关关雎鸠,在河之洲”属于:(  )', '兴(起兴,先言他物以引起所咏之辞)', ['赋(直接铺陈)', '夸张', '排比'], '以水鸟和鸣引出君子对淑女的爱慕。', '《关雎》开篇以雎鸠起兴,是《诗经》“兴”手法的典范。'],
    ],
    'eng.dialog': [
      [2, '— How long have you been learning to play the guitar? — (  )', 'Since I was in Grade 6.', ['In two years.', 'Once a week.', 'Two years ago.'], 'Use “since” or “for” with present perfect continuous.', '“Since I was in Grade 6.” matches “How long have you been…”.'],
      [2, '— Could you explain this physics problem to me after class? — (  )', 'With pleasure! Let’s go over it together.', ['Never mind.', 'It doesn’t matter.', 'I’m afraid you’re wrong.'], 'Accept a classmate’s request warmly.', '“With pleasure! Let’s go over it together.” is warm and helpful.'],
      [3, '— I’m not sure whether to join the debate team or the coding club. — (  )', 'Why not attend a trial session of both before deciding?', ['You must quit both.', 'Debating is boring.', 'I have no idea what coding is.'], 'Give constructive advice for making a decision.', 'Attending a trial session of both is practical, balanced advice.'],
      [3, '— Do you know who invented the movable-type printing press in China? — (  )', 'Yes, Bi Sheng invented it during the Song Dynasty.', ['It was invented in Shanghai.', 'Yes, I like printing.', 'No, I am reading a book.'], 'Answer the historical question accurately.', 'Bi Sheng invented clay movable-type printing in the Song Dynasty.'],
      [4, '— What a pity we missed the opening of the astronomy exhibition! — (  )', 'Don’t worry, the main star show starts in twenty minutes.', ['Congratulations on winning!', 'I’m glad we missed it.', 'How expensive is the ticket?'], 'Reassure a friend with helpful information.', 'Pointing out the upcoming star show turns disappointment into excitement.'],
      [5, '— I strongly believe AI tools should assist learning rather than replace our own thinking. — (  )', 'I couldn’t agree more. Thinking independently is what truly builds skill.', ['I agree that we should never study.', 'AI is a kind of weather.', 'You’re welcome.'], 'Express strong agreement in formal discussion.', '“I couldn’t agree more.” is an idiomatic way to express full agreement.'],
    ],
    'eng.read': [
      [2, 'Read: "Sound travels faster in water than in air, and fastest in solids like steel." In which medium does sound travel fastest?', 'In solids like steel.', ['In air.', 'In water.', 'In outer space.'], 'Find the superlative “fastest” in the sentence.', 'Sound travels fastest in solids like steel.'],
      [3, 'Read: "To prevent eye strain, doctors recommend the 20-20-20 rule: every 20 minutes, look at something 20 feet away for 20 seconds." What is the goal of this rule?', 'To protect your eyes from strain.', ['To read 20 books a month.', 'To run 20 minutes a day.', 'To sleep for 20 hours.'], 'Check the opening phrase “To prevent eye strain”.', 'The 20-20-20 rule is designed to protect your eyes from strain.'],
      [3, 'Read: "The ancient Silk Road was not only a trade route for silk and spices, but also a bridge for art, science, and culture." What else spread along the Silk Road besides goods?', 'Art, science, and culture.', ['Only gold coins.', 'Modern airplanes.', 'Only silk fabrics.'], 'Read after “but also a bridge for…”.', 'It served as a bridge for art, science, and culture.'],
      [4, 'Read: "Unlike fossil fuels, wind and tidal energy are renewable because nature constantly replenishes them." What does "replenishes" mean?', 'Refills or restores naturally.', ['Destroys forever.', 'Turns into plastic.', 'Hides underground.'], 'Link “renewable” with “constantly replenishes”.', '“replenishes” means refills or restores naturally.'],
      [4, 'Read: "In a blind taste test, 70% of students could not tell the difference between tap water and expensive bottled water." What conclusion can be drawn?', 'Expensive bottled water does not necessarily taste different from tap water.', ['Tap water is always blue.', 'All students disliked water.', 'Bottled water is banned in schools.'], 'Interpret what the 70% result implies.', 'Most tasters could not tell them apart, showing price doesn’t guarantee a different taste.'],
      [5, 'Read: "Urban parks act as ‘green lungs’ by absorbing carbon dioxide, cooling hot streets, and giving residents peaceful spaces." Why does the author call parks "green lungs"?', 'Because parks clean the air just as lungs help living things breathe.', ['Because parks are shaped like triangles.', 'Because trees cannot grow in cities.', 'Because parks only open in winter.'], 'Understand the metaphor “green lungs”.', 'Parks absorb CO₂ and refresh urban air, functioning like lungs for a city.'],
    ],
    'poem.apprec': [
      [2, '“晴川历历汉阳树,芳草萋萋鹦鹉洲”中“历历”“萋萋”两个叠词的表达效果是:(  )', '音韵和谐,生动绘出江岸树木分明、芳草茂盛的明丽画面', ['表现江面雾气很重', '说明汉阳没有树木', '渲染阴森恐怖气氛'], '品味叠词的声韵美与画面感。', '叠词既富音乐美,又把晴日汉阳的明朗春景写得历历在目。'],
      [3, '“征蓬出汉塞,归雁入胡天”中王维以“征蓬”“归雁”自比,流露出:(  )', '飘零孤寂的羁旅之感与被排挤出朝廷的郁愤', ['外出郊游的轻松愉快', '想当猎人的愿望', '对大雁南飞的好奇'], '“征蓬”指随风飘飞的蓬草,常喻漂泊游子。', '以飘飞蓬草、北归大雁自喻,含蓄传达出使边塞的孤寂与漂泊感。'],
      [3, '“采菊东篱下,悠然见南山”之后“此中有真意,欲辨已忘言”表达了:(  )', '领悟自然真谛后超脱言辞、宁静自适的人生境界', ['忘记了自己想说什么词', '觉得种菊花太累', '想和邻居辩论'], '体会陶渊明回归自然、物我合一的哲学意蕴。', '诗人在田园静观中体悟人生真趣,只可意会无需多言。'],
      [4, '“黑云压城城欲摧,甲光向日金鳞开”的艺术特色在于:(  )', '既写敌军压境之危,又以日照甲光显守军威武不屈', ['描写暴风雨前的农村', '表达对战争的漠不关心', '只写了夜晚景象'], '对比“黑云”的沉重与“金鳞”的耀眼。', '一暗一明强烈对照,尽显大战当前紧张氛围与将士必胜豪气。'],
      [4, '“无可奈何花落去,似曾相识燕归来”被称为“天然奇偶”,美在:(  )', '将时光流逝的惋惜与旧燕重来的欣慰自然交融', ['描写冬天大雪纷飞', '批评春天花开太晚', '只用数字对仗'], '品味晏殊词清丽圆融、情理兼备的韵味。', '既有对美好消逝的淡淡怅惘,又含生命轮回重逢的温润慰藉。'],
      [5, '“报君黄金台上意,提携玉龙为君死”运用“黄金台”典故的用意是:(  )', '借燕昭王礼贤下士之典,抒发将士誓死报效国家的忠烈豪情', ['说明城台是用黄金砌的', '抱怨军饷不够高', '赞美工匠建筑手艺'], '了解战国燕昭王筑黄金台延揽天下贤才的典故。', '用典贴切,彰显守边将士感念君恩、浴血沙场的报国决心。'],
    ],
    'poem.famous': [
      [2, '“几处早莺争暖树”的下一句是:(  )', '谁家新燕啄春泥', ['乱花渐欲迷人眼', '浅草才能没马蹄', '最爱湖东行不足'], '白居易《钱塘湖春行》咏西湖早春。', '“几处早莺争暖树,谁家新燕啄春泥”写尽早春生机。'],
      [2, '“日暮乡关何处是”的下一句是:(  )', '烟波江上使人愁', ['昔人已乘黄鹤去', '此地空余黄鹤楼', '黄鹤一去不复返'], '崔颢《黄鹤楼》千古绝唱的结尾联。', '“烟波江上使人愁”将浩渺江景与浓烈乡愁融为一体。'],
      [3, '下列诗句中,抒发壮志豪情的是:(  )', '老骥伏枥,志在千里', ['夕阳西下,断肠人在天涯', '感时花溅泪,恨别鸟惊心', '无可奈何花落去,似曾相识燕归来'], '辨别豪迈进取与伤感惜别的情感基调。', '曹操《龟虽寿》“老骥伏枥,志在千里”抒发老当益壮的豪情。'],
      [4, '“烽火连三月”的下一句是:(  )', '家书抵万金', ['国破山河在', '城春草木深', '白头搔更短'], '杜甫《春望》写安史之乱期间的思家之痛。', '“烽火连三月,家书抵万金”道出战乱中家信的无比珍贵。'],
      [4, '“富贵不能淫,贫贱不能移”的下一句是:(  )', '威武不能屈', ['居天下之广居', '立天下之正位', '行天下之大道'], '孟子论“大丈夫”品格的名言。', '“威武不能屈”彰显不为强权屈服的浩然正气。'],
      [5, '“天接云涛连晓雾,星河欲转千帆舞”出自哪位词人的豪放名篇?', '李清照《渔家傲》', ['苏轼《水调歌头》', '辛弃疾《破阵子》', '柳永《雨霖铃》'], '婉约词宗李清照极富浪漫气魄的代表作。', '出自李清照《渔家傲》,气象宏阔,想象瑰丽。'],
    ],
  },

  g8b: {
    'math.think': [
      [2, '一次函数 y = -2x + 6 与 x 轴、y 轴围成的三角形面积是:(  )', '9', ['12', '6', '18'], '先求与坐标轴交点:(3, 0) 和 (0, 6)。', '面积 = 1/2 × 3 × 6 = 9。'],
      [3, '菱形的两条对角线长分别为 6 和 8,则该菱形的周长是:(  )', '20', ['24', '28', '14'], '菱形对角线互相垂直平分,半对角线为 3 和 4。', '由勾股定理得边长为 5,周长 = 4×5 = 20。'],
      [3, '已知正比例函数 y = kx 经过点 (-2, 6),则当 x = 3 时 y = (  )', '-9', ['9', '-1', '1'], '先代入 (-2, 6) 求出 k = -3。', 'y = -3x,当 x=3 时 y = -9。'],
      [4, '从 1, 2, 3, 4 中随机不放回任取两数,两数之和为偶数的概率是:(  )', '1/3', ['1/2', '2/3', '1/4'], '共 6 种组合:(1,2)(1,3)(1,4)(2,3)(2,4)(3,4)。', '和为偶数的有 (1,3) 与 (2,4) 共 2 种,概率为 2/6 = 1/3。'],
      [4, '若方程 x/(x - 2) = 1 + m/(x - 2) 有增根,则 m = (  )', '2', ['-2', '0', '1'], '增根必使分母为 0,即 x=2,代入去分母后的整式方程。', '去分母得 x = x - 2 + m ⇒ m = 2。'],
      [5, '把直线 y = 2x - 1 向上平移 4 个单位,再向右平移 1 个单位,所得直线为:(  )', 'y = 2x + 1', ['y = 2x + 3', 'y = 2x + 5', 'y = 2x - 3'], '上加下减常数项,左加右减自变量 x。', 'y = 2(x - 1) - 1 + 4 = 2x + 1。'],
    ],
    'chn.extread': [
      [2, '《简·爱》中女主人公简·爱在桑菲尔德庄园追求的是:(  )', '人格独立、自尊自爱与精神平等的爱情', ['巨额遗产与贵族头衔', '安逸顺从的依附生活', '远航经商'], '记住简·爱“我们的精神是平等的”经典宣言。', '夏洛蒂·勃朗特通过简·爱赞颂独立自尊的女性人格。'],
      [3, '《礼记·大道之行也》勾画的“大同”社会核心特征是:(  )', '天下为公,选贤与能,讲信修睦,老有所终幼有所长', ['人人各自为政', '只重视商业贸易', '取消一切礼仪'], '回想《大道之行也》开篇名句。', '“大道之行也,天下为公”寄托古人对公平和谐理想社会的向往。'],
      [3, '在演讲稿写作中,开篇提出一个与听众切身相关的问题,主要作用是:(  )', '迅速拉近距离、吸引听众注意力并引出论题', ['凑足演讲字数', '让听众感到困惑', '替代结尾总结'], '站在演讲现场互动效果的角度思考。', '以贴近听众的设问开篇能瞬间引发共鸣、聚焦主题。'],
      [4, '《马说》中韩愈借“千里马常有,而伯乐不常有”深刻揭露:(  )', '封建统治者不识人才、埋没摧残人才的社会现实', ['古代马匹数量稀少', '伯乐养马技术失传', '千里马吃得太多'], '体会托物寓意的讽刺手法。', '韩愈以千里马喻人才、伯乐喻明君,抒发怀才不遇的愤懑。'],
      [4, '《庄子·北冥有鱼》中大鹏“水击三千里,抟扶摇而上者九万里”体现庄子散文:', '想象奇崛宏阔、汪洋恣肆的浪漫风格', ['平实克制的公文风格', '严密的数学论证风格', '悲切凄凉的哀怨风格'], '感受鲲鹏展翅九万里的雄奇意象。', '庄子善用雄奇寓言展现高远志向与宏大境界。'],
      [5, '“虽有嘉肴,弗食,不知其旨也”紧接着用来类比学习的道理是:(  )', '教学相长,只有亲自学习与教授才能发现不足并不断提升', ['美食必须趁热吃', '读书比吃饭重要', '老师不需要再学习'], '出自《礼记·学记》“虽有至道,弗学,不知其善也”。', '以尝美食喻求至道,最终阐明“教学相长”的教育智慧。'],
    ],
    'eng.dialog': [
      [2, '— Have you decided where to go for the summer volunteer project? — (  )', 'Yes, I’m going to help at the community library.', ['Yes, I went yesterday.', 'No, I like volunteering.', 'It is very hot in summer.'], 'Share your future plan clearly.', '“Yes, I’m going to help at the community library.” answers directly.'],
      [2, '— What does this traffic sign with a red circle and a crossed bicycle mean? — (  )', 'It means bicycles are not allowed here.', ['You can buy bicycles here.', 'It is a bicycle parking lot.', 'Bicycles must go faster.'], 'Interpret the prohibition sign accurately.', 'A red crossed symbol means bicycles are not allowed.'],
      [3, '— I’m thinking of starting a podcast about Chinese poetry in English. — (  )', 'What a creative idea! I’d love to be your first listener.', ['Poetry is too old.', 'Never mind.', 'How many pencils do you have?'], 'Give enthusiastic, supportive feedback.', '“What a creative idea! I’d love to be your first listener.” encourages the plan.'],
      [3, '— Could you tell me how to use this online dictionary effectively? — (  )', 'Sure! Always check example sentences, not just the Chinese meaning.', ['Dictionaries are heavy.', 'I bought it last week.', 'No, I don’t like English.'], 'Offer a practical learning tip.', 'Checking example sentences helps you learn real usage in context.'],
      [4, '— Why did the science team repeat the experiment three times? — (  )', 'To make sure their data was reliable and not just by chance.', ['Because they forgot the first two.', 'To waste lab materials.', 'Because it was raining.'], 'Explain the scientific purpose of repeated trials.', 'Repeating trials ensures results are reliable rather than accidental.'],
      [5, '— Some people say paper newspapers will disappear completely. What’s your view? — (  )', 'They may shrink, yet some readers still value the calm experience of print.', ['Newspapers are made of paper.', 'I read an email.', 'Yes, I disappeared.'], 'Express a balanced, thoughtful viewpoint.', 'Acknowledging both digital trends and print’s value shows balanced reasoning.'],
    ],
    'eng.read': [
      [2, 'Read: "The International Space Station orbits Earth about 16 times every 24 hours." How many sunrises do astronauts see in one day?', 'About 16.', ['1.', '24.', '8.'], 'Each full orbit brings one sunrise.', 'Orbiting Earth about 16 times per day means roughly 16 sunrises.'],
      [3, 'Read: "When you laugh, your brain releases endorphins, which naturally lower stress and lift your mood." What is a benefit of laughing?', 'It lowers stress and improves your mood.', ['It raises blood pressure permanently.', 'It causes headaches.', 'It stops you from sleeping.'], 'Look at the effect of endorphins described.', 'Endorphins naturally lower stress and lift your mood.'],
      [3, 'Read: "Although Venice is famous for its canals, rising sea levels threaten its historic buildings, so engineers built movable flood barriers." Why were flood barriers built?', 'To protect historic buildings from rising water.', ['To stop boats from entering.', 'To build taller bridges.', 'To drain all the canals forever.'], 'Connect the threat (“rising sea levels”) to the solution.', 'Engineers built movable barriers to protect Venice’s historic buildings.'],
      [4, 'Read: "Writing notes by hand is slower than typing, yet studies show it forces the brain to summarize ideas, leading to deeper understanding." Why can handwriting help learning?', 'It encourages summarizing and deeper processing.', ['It lets you copy every single word faster.', 'It requires an internet connection.', 'It makes notes impossible to read.'], 'Find the causal phrase “forces the brain to…”.', 'Handwriting encourages summarizing ideas, which deepens understanding.'],
      [4, 'Read: "In a food web, removing even one species of insect can affect the birds and plants that depend on it." What principle does this illustrate?', 'Ecosystems are tightly interconnected.', ['Insects are unimportant in nature.', 'Plants never interact with animals.', 'Birds only eat seeds.'], 'Generalize from the chain reaction described.', 'Affecting one species ripples through others, proving ecosystems are interconnected.'],
      [5, 'Read: "Critics doubted the young architect’s bamboo bridge could hold heavy crowds, but it stood firm through two typhoons." What is the tone toward the architect?', 'Admiring and validating.', ['Mocking and angry.', 'Indifferent and bored.', 'Confused and fearful.'], 'Contrast the critics’ doubt with the bridge’s triumph.', 'Standing firm through two typhoons validates and admires the architect’s design.'],
    ],
    'poem.apprec': [
      [2, '“可怜身上衣正单,心忧炭贱愿天寒”刻画卖炭翁矛盾心理的深刻意义在于:', '凸显底层劳动者在严寒与生计夹缝中的悲惨处境', ['说明卖炭翁非常抗冻', '赞美冬天景色美丽', '表现卖炭翁很贪心'], '穿得极单薄却盼天气更冷以便炭能卖好价钱。', '白居易以极具张力的心理描写寄予对穷苦百姓的深切同情。'],
      [3, '“零落成泥碾作尘,只有香如故”借梅花高洁品格寄寓陆游:(  )', '虽遭排挤打击仍坚守爱国初心的贞洁气节', ['梅花香味很难闻', '春天应该多采梅花', '隐居山林不问世事'], '《卜算子·咏梅》是陆游托物言志的典范。', '哪怕凋零化尘仍清香不改,象征诗人百折不挠的崇高气节。'],
      [3, '“海内存知己,天涯若比邻”与“桃花潭水深千尺,不及汪伦送我情”共同点是:', '都抒发真挚深厚的友情,且不落伤感俗套', ['都描写边塞战争', '都是思念故乡父母', '都运用了借代手法'], '对比王勃与李白两首著名送别诗的情感基调。', '前者豪迈豁达,后者真挚热烈,均讴歌深厚动人的友谊。'],
      [4, '“挥手自兹去,萧萧班马鸣”与“山回路转不见君,雪上空留马行处”都写离别,妙在:', '不直接写泪流满面,而以马鸣、马蹄印含蓄传情', ['都写于炎热夏天', '都用了夸张数字', '都是劝人努力学习'], '体会“含蓄蕴藉、言有尽而意无穷”的留白艺术。', '两句均借物象留白,将绵长不舍之情写得余韵悠长。'],
      [4, '“俄顷风定云墨色,秋天漠漠向昏黑”在《茅屋为秋风所破歌》中的作用是:', '既写暴风雨将至的压抑景象,又烘托诗人焦灼凄苦的心境', ['说明秋天景色迷人', '表现诗人喜欢看云', '交代时间是中午'], '景物描写与人物心境相互映衬。', '阴沉欲雨的秋夜环境强烈烘托出屋破漏雨前的忧虑与凄凉。'],
      [5, '“气蒸云梦泽,波撼岳阳城”中“蒸”“撼”二字极富表现力,写出洞庭湖:', '水汽升腾弥漫、波涛震动城郭的磅礴雄伟气势', ['湖水十分平静温顺', '湖边天气非常干燥', '城墙年久失修'], '孟浩然此联历来被赞为描摹洞庭湖壮阔之冠。', '“蒸”见湖面辽阔水汽浩荡,“撼”见巨浪排空之雷霆之力。'],
    ],
    'poem.famous': [
      [2, '“关关雎鸠,在河之洲”的下一句是:(  )', '窈窕淑女,君子好逑', ['参差荇菜,左右流之', '蒹葭苍苍,白露为霜', '青青子衿,悠悠我心'], '《诗经》开篇第一首《关雎》。', '“窈窕淑女,君子好逑”开启中国诗歌浪漫爱情传统。'],
      [2, '“蒹葭苍苍,白露为霜”的下一句是:(  )', '所谓伊人,在水一方', ['溯洄从之,道阻且长', '溯游从之,宛在水中央', '挑兮达兮,在城阙兮'], '《诗经·秦风·蒹葭》意境朦胧优美。', '“所谓伊人,在水一方”写对美好理想与知音的执着追寻。'],
      [3, '下列诗句中,包含“花”意象的是:(  )', '落红不是无情物,化作春泥更护花', ['海内存知己,天涯若比邻', '气蒸云梦泽,波撼岳阳城', '欲济无舟楫,端居耻圣明'], '寻找咏花名句。', '龚自珍“落红不是无情物,化作春泥更护花”借落花明志。'],
      [4, '“安得广厦千万间”的下一句是:(  )', '大庇天下寒士俱欢颜', ['风雨不动安如山', '何时眼前突兀见此屋', '吾庐独破受冻死亦足'], '杜甫《茅屋为秋风所破歌》千古名句。', '“大庇天下寒士俱欢颜”抒发忧国忧民的赤子情怀。'],
      [4, '“无意苦争春”的下一句是:(  )', '一任群芳妒', ['驿外断桥边', '寂寞开无主', '零落成泥碾作尘'], '陆游《卜算子·咏梅》写梅花孤高淡泊。', '“无意苦争春,一任群芳妒”表现不与世俗争名夺利的品格。'],
      [5, '“青青子衿,悠悠我心”后来被曹操引用在《短歌行》中,表达:(  )', '渴望延揽天下贤才的诚挚心情', ['对青色衣领的喜爱', '对春天郊游的向往', '对朋友迟到的抱怨'], '联系曹操求贤若渴的历史佳话。', '原写思慕之情,曹操化用以抒发广纳贤才的博大胸襟。'],
    ],
  },

  g9: {
    'math.think': [
      [2, '若 △ABC ∽ △DEF,且相似比为 2:3,则它们的面积之比为:(  )', '4:9', ['2:3', '8:27', '3:2'], '相似三角形的面积比等于相似比的平方。', '(2:3)² = 4:9。'],
      [3, '在 Rt△ABC 中,∠C=90°,若 sin A = 3/5,则 cos A = (  )', '4/5', ['3/4', '4/3', '2/5'], '利用同角三角比关系 sin²A + cos²A = 1。', 'cos A = √(1 - 9/25) = 4/5。'],
      [3, '抛物线 y = (x - 2)² + 3 的顶点坐标和对称轴分别是:(  )', '(2, 3), 直线 x = 2', ['(-2, 3), 直线 x = -2', '(2, -3), 直线 x = 2', '(3, 2), 直线 x = 3'], '对照顶点式 y = a(x - h)² + k。', 'h=2, k=3,顶点为 (2, 3),对称轴为直线 x = 2。'],
      [4, '若二次函数 y = x² - 6x + c 的图像与 x 轴只有一个交点,则 c = (  )', '9', ['6', '3', '-9'], '与 x 轴只有一个交点等价于判别式 Δ = 0。', '(-6)² - 4×1×c = 0 ⇒ c = 9。'],
      [4, '已知向量 a⃗ 与 b⃗ 方向相反,且 |a⃗| = 2|b⃗|,则 a⃗ = (  )', '-2b⃗', ['2b⃗', '-1/2 b⃗', '1/2 b⃗'], '方向相反系数为负,长度 2 倍系数绝对值为 2。', '因此 a⃗ = -2b⃗。'],
      [5, '把抛物线 y = -x² 先向左平移 1 个单位,再向下平移 2 个单位,新解析式是:(  )', 'y = -(x + 1)² - 2', ['y = -(x - 1)² - 2', 'y = -(x + 1)² + 2', 'y = -(x - 1)² + 2'], '记住平移口诀:左加右减(对 x),上加下减(对常数)。', '向左 1 得 -(x+1)²,再向下 2 得 y = -(x+1)² - 2。'],
    ],
    'chn.extread': [
      [2, '《艾青诗选》中最常出现的两大核心意象是:(  )', '“土地”与“太阳”', ['“大海”与“孤帆”', ['“竹林”与“明月”'][0], '“楼阁”与“骏马”'], '联想《我爱这土地》《向太阳》。', '“土地”凝聚对祖国人民的深沉挚爱,“太阳”象征光明与希望。'],
      [3, '《水浒传》中林冲从隐忍退让到被逼上梁山的转折性经典情节是:(  )', '风雪山神庙', ['景阳冈打虎', '倒拔垂杨柳', '醉打蒋门神'], '陆谦火烧草料场彻底粉碎了林冲的幻想。', '“风雪山神庙”中林冲手刃仇敌,彻底走上反抗之路。'],
      [3, '《岳阳楼记》中“不以物喜,不以己悲”体现古代仁人志士:(  )', '超脱个人得失与外物顺逆的旷达胸怀', ['对外界风景毫无感觉', '永远不会伤心流泪', '拒绝与朋友交往'], '理解“互文”:不因外物好坏和自己得失而或喜或悲。', '这句彰显古仁人坚守内心志向、不为境遇动摇的崇高修养。'],
      [4, '《醉翁亭记》中欧阳修写“醉翁之意不在酒,在乎山水之间也”,其中“乐”的深层含义是:', '与民同乐的政治理想与豁达情怀', ['只爱独自喝醉', '炫耀亭子建得豪华', '逃避一切政务'], '联系后文“人知从太守游而乐,而不知太守之乐其乐也”。', '太守不仅乐于山水,更以百姓安居乐业为最高之乐。'],
      [4, '在驳论文阅读中,先摆出对方的错误观点,再逐层批驳并树立自己观点,这叫:(  )', '先破后立', ['以小见大', '欲扬先抑', '托物言志'], '抓住“破”(批驳)与“立”(立论)的关系。', '“先破后立”逻辑严密、针对性强,是驳论文经典结构。'],
      [5, '《湖心亭看雪》中“雾凇沆砀,天与云与山与水,上下一白”运用的描写手法是:', '白描(不加渲染,寥寥数笔勾勒苍茫雪境)', ['工笔浓彩', '排比议论', '反语讽刺'], '张岱连用三个“与”字平实勾画天地一色。', '白描手法简练传神,尽显西湖雪夜混沌空灵之美。'],
    ],
    'eng.dialog': [
      [2, '— Excuse me, do you know if the library stays open during the winter break? — (  )', 'Yes, it’s open from 9 a.m. to 4 p.m. except on holidays.', ['Yes, I stayed there.', 'No, winter is cold.', 'I borrowed two books.'], 'Provide the exact opening hours clearly.', '“Yes, it’s open from 9 a.m. to 4 p.m. except on holidays.” answers accurately.'],
      [2, '— Congratulations on winning first prize in the Shanghai Youth Innovation Contest! — (  )', 'Thank you! I couldn’t have done it without my teammates.', ['You’re welcome.', 'Never mind.', 'It’s not fair.'], 'Accept congratulations humbly and gratefully.', 'Thanking teammates shows modesty and teamwork.'],
      [3, '— I’m struggling to balance exam revision with enough sleep. — (  )', 'Try making a realistic schedule and focusing on weak topics first.', ['Just stop sleeping completely.', 'Don’t review at all.', 'Exams are easy for everyone.'], 'Give smart, healthy study advice.', 'A realistic schedule targeting weak topics maximizes efficiency and rest.'],
      [3, '— What impressed you most about the Dunhuang exhibition? — (  )', 'The vivid murals and how digital tech helps preserve them.', ['It was in a museum.', 'I took Line 2.', 'Yes, it impressed me.'], 'Share a specific, thoughtful impression.', 'Mentioning the murals and digital preservation gives a rich answer.'],
      [4, '— Would you recommend watching English documentaries with English subtitles? — (  )', 'Definitely! It connects spoken sounds with authentic vocabulary.', ['No, never watch anything.', 'Subtitles are always wrong.', 'I don’t have a TV.'], 'Explain why English subtitles help language learners.', 'Matching spoken audio with English subtitles builds listening and vocabulary.'],
      [5, '— Some argue that exploring space costs too much. How would you respond? — (  )', 'Space research also drives medical, weather, and communication breakthroughs on Earth.', ['Space is very dark.', 'Astronauts float in air.', 'I have never been to Mars.'], 'Offer a well-reasoned counterargument.', 'Pointing out Earth-side spinoff technologies directly addresses the cost concern.'],
    ],
    'eng.read': [
      [2, 'Read: "The human heart beats about 100,000 times a day, pumping blood through roughly 96,000 kilometers of blood vessels." What does this fact highlight?', 'The remarkable endurance and power of the human heart.', ['Humans should never exercise.', 'Blood vessels are very short.', 'The heart stops at night.'], 'Focus on the huge numbers showing continuous work.', 'The figures emphasize the remarkable endurance of the human heart.'],
      [3, 'Read: "To save historical manuscripts from fading, archivists scan them under cool LED lights and store high-resolution copies in digital vaults." How are manuscripts protected?', 'By digital scanning with safe lighting.', ['By placing them in bright sunlight.', 'By rewriting them with crayons.', 'By burying them in sand.'], 'Check the two methods stated: cool LED scanning and digital storage.', 'Cool LED scanning and digital vaults preserve manuscripts safely.'],
      [3, 'Read: "When smartphones are kept out of the bedroom at night, teenagers fall asleep faster and report better concentration the next morning." What is the practical takeaway?', 'Keeping phones away at bedtime improves sleep and focus.', ['Using phones in bed helps concentration.', 'Teenagers should buy two phones.', 'Morning classes should be cancelled.'], 'Turn the research finding into a clear takeaway.', 'Removing phones from the bedroom supports better sleep and focus.'],
      [4, 'Read: "Marie Curie refused to patent the process of isolating radium because she believed scientific discoveries should serve all humanity." What motivated her decision?', 'A generous commitment to the public good.', ['A desire to become the richest scientist.', 'Fear of chemistry labs.', 'Lack of interest in science.'], 'Focus on “should serve all humanity”.', 'She prioritized the public good over personal profit.'],
      [4, 'Read: "While algorithms can recommend songs you already like, exploring unfamiliar genres on your own keeps curiosity alive." What is the author’s warning?', 'Relying only on algorithms can narrow our tastes and curiosity.', ['Music algorithms never work.', 'Everyone should stop listening to music.', 'Unfamiliar genres are always bad.'], 'Notice the contrast introduced by “While…”.', 'Only following algorithm suggestions limits discovery and curiosity.'],
      [5, 'Read: "A hypothesis is not a wild guess; it is a testable prediction grounded in prior observation that experiments can either support or disprove." What makes a hypothesis scientific?', 'It is based on observation and can be tested by experiments.', ['It can never be proven wrong.', 'It is chosen by flipping a coin.', 'It requires no evidence at all.'], 'Look for the two key criteria: prior observation and testability.', 'A scientific hypothesis is grounded in observation and testable.'],
    ],
    'poem.apprec': [
      [2, '“但愿人长久,千里共婵娟”中“婵娟”借指明月,表达苏轼:(  )', '跨越空间阻隔、对亲人与天下人的美好祝愿', ['抱怨月亮太亮', '想乘船去远方', '感叹人生短暂无望'], '体会苏轼从思亲郁结走向豁达祝愿的情感升华。', '此句化悲为愿,寄托愿亲人平安长久、共赏明月的深情。'],
      [3, '“沉舟侧畔千帆过,病树前头万木春”表现刘禹锡虽遭二十三年贬谪却依然:', '豁达昂扬、对新事物与未来充满信心', ['彻底消沉绝望', '后悔与白居易做朋友', '怨恨岁月流逝'], '品味诗人在逆境中不屈不挠的乐观精神。', '诗句以生动对比展现百折不挠、向前看的豁达气度。'],
      [3, '“春蚕到死丝方尽,蜡炬成灰泪始干”以“丝”谐音“思”,如今常用来赞美:', '教师等奉献者鞠躬尽瘁、无私育人的崇高精神', ['养蚕技术很先进', '蜡烛比电灯更亮', '秋天收获季节'], '体会李商隐此联从挚爱深情升华为奉献精神的恒久魅力。', '千古名联如今广泛歌颂鞠躬尽瘁、无私奉献的精神。'],
      [4, '“露从今夜白,月是故乡明”明明天下月亮相同,杜甫却说“故乡明”,妙在:', '融入主观深情,将浓烈的思乡之情投射到明月上', ['故乡海拔比别处高', '那天晚上别处多云', '诗人记错了天文知识'], '体会诗歌“以情观景、主观真实胜于客观真实”的艺术魅力。', '并非物理亮度不同,而是游子炽热的思乡之情让故乡月格外明朗。'],
      [4, '“鸡声茅店月,人迹板桥霜”十个字纯用名词意象组合,巧妙勾勒出:', '游子黎明早行的清冷画面与羁旅艰辛', ['热闹非凡的集市', '夏日午后的闲适', '豪迈奔放的边塞大战'], '温庭筠《商山早行》炼字组象的典范。', '六个意象白描叠加,无一“早”字而尽显清晨早行之清寒。'],
      [5, '“长风破浪会有时,直挂云帆济沧海”在《行路难》全诗结构中起到的作用是:', '冲破前文“拔剑四顾心茫然”的苦闷,将情绪推向昂扬高潮', ['重复前文的悲伤', '描写海上台风灾害', '劝告朋友不要出海'], '纵观《行路难》抑扬顿挫的情感起伏。', '诗人在重重受挫后仍坚信理想终将实现,尽显盛唐浪漫豪情。'],
    ],
    'poem.famous': [
      [2, '“人有悲欢离合”的下一句是:(  )', '月有阴晴圆缺', ['此事古难全', '但愿人长久', '千里共婵娟'], '苏轼《水调歌头》写人生与自然常理。', '“人有悲欢离合,月有阴晴圆缺,此事古难全”极富哲理。'],
      [2, '“怀旧空吟闻笛赋”的下一句是:(  )', '到乡翻似烂柯人', ['巴山楚水凄凉地', '二十三年弃置身', '今日听君歌一曲'], '刘禹锡《酬乐天扬州初逢席上见赠》用两个典故写世事沧桑。', '“到乡翻似烂柯人”借王质观棋典故感叹归乡恍如隔世。'],
      [3, '下列诗句中,包含“酒”意象的是:(  )', '今日听君歌一曲,暂凭杯酒长精神', ['无言独上西楼,月如钩', '长风破浪会有时,直挂云帆济沧海', '鸡声茅店月,人迹板桥霜'], '寻找含“酒”字的飞花令。', '刘禹锡“暂凭杯酒长精神”借酒振奋精神、昂首前行。'],
      [4, '“先天下之忧而忧”的下一句是:(  )', '后天下之乐而乐', ['不以物喜', '不以己悲', '居庙堂之高则忧其民'], '范仲淹《岳阳楼记》千古传诵的警句。', '“先天下之忧而忧,后天下之乐而乐”凝聚中华士人的家国担当。'],
      [4, '“欲渡黄河冰塞川”的下一句是:(  )', '将登太行雪满山', ['金樽清酒斗十千', '玉盘珍羞直万钱', '停杯投箸不能食'], '李白《行路难》以冰塞黄河、雪满太行喻仕途艰难。', '“将登太行雪满山”形象写出理想之路阻碍重重。'],
      [5, '“醉翁之意不在酒”如今作为成语,常用来比喻:(  )', '本意不在此,而在别的方面', ['非常喜欢品尝美酒', '喝醉了忘记回家的路', '欣赏风景时要带酒'], '理解成语的引申义。', '原指欧阳修志在山水与民同乐,今喻真实意图另有所指。'],
    ],
  },

  g9b: {
    'math.think': [
      [2, '在圆 O 中,半径为 5,弦 AB 长为 8,则圆心 O 到弦 AB 的距离为:(  )', '3', ['4', '6', '√39'], '由垂径定理得半弦长为 4,再用勾股定理。', 'd = √(5² - 4²) = 3。'],
      [3, '同弧所对的圆心角为 110°,则该弧所对的圆周角为:(  )', '55°', ['110°', '70°', '220°'], '一条弧所对的圆周角等于它所对圆心角的一半。', '110° ÷ 2 = 55°。'],
      [3, '数据 2, 4, 6, 8, 10 的方差是:(  )', '8', ['6', '10', '4'], '先求平均数 6,再求各数与 6 差的平方的平均数。', '[(16+4+0+4+16)/5] = 40/5 = 8。'],
      [4, 'PA、PB 是圆 O 的两条切线,∠APB = 60°,若 PA = 4√3,则圆 O 半径为:(  )', '4', ['4√3', '2√3', '8'], '连接 OP、OA,得 Rt△OAP 中 ∠APO = 30°。', 'OA = PA·tan30° = 4√3 × (√3/3) = 4。'],
      [4, '正六边形的边长为 6,则它的外接圆半径与内切圆半径分别为:(  )', '6 和 3√3', ['6 和 3', '3√3 和 6', '12 和 6√3'], '正六边形可分成 6 个边长为 6 的等边三角形。', '外接圆半径 R=6,内切圆半径即等边三角形的高 3√3。'],
      [5, '圆锥底面半径为 3,母线长为 5,则其侧面积为:(  )', '15π', ['24π', '30π', '12π'], '圆锥侧面积公式 S侧 = πrl。', 'S侧 = π × 3 × 5 = 15π。'],
    ],
    'chn.extread': [
      [2, '《儒林外史》与《红楼梦》同为清代长篇小说巅峰,《红楼梦》的作者是:(  )', '曹雪芹', ['吴敬梓', '施耐庵', '罗贯中'], '中国古典小说艺术最高峰。', '曹雪芹以“批阅十载,增删五次”的心血创作《红楼梦》。'],
      [3, '《曹刿论战》中曹刿认为鲁国可以应战的根本前提是:(  )', '“小大之狱,虽不能察,必以情”(取信于民)', ['鲁国兵器比齐国先进', '鲁庄公亲自上阵冲锋', '齐国军队粮草不足'], '对比鲁庄公说的衣食分人、祭祀神明与曹刿看重的民心。', '“民心向背”是决定战争胜负的政治基础。'],
      [3, '《出师表》中诸葛亮反复叮嘱后主刘禅的核心治国建议不包括:(  )', '紧闭言路、独断专行', ['广开言路(开张圣听)', '严明赏罚(陟罚臧否,不宜异同)', '亲贤臣、远小人'], '找出与诸葛亮三条核心建议相反的一项。', '诸葛亮力主开张圣听、赏罚分明、亲贤远佞,绝非独断专行。'],
      [4, '《送东阳马生序》中宋濂以自己幼年抄书、踏雪求师的经历勉励后学,主旨是:', '勤奋专心是学业有成的关键,切莫因条件优越而懈怠', ['抱怨自己小时候太穷', '炫耀自己读过很多书', '劝人不要去远方求学'], '“以中有足乐者,不知口体之奉不若人也”。', '宋濂现身说法,激励太学生珍惜优越条件、刻苦治学。'],
      [4, '《邹忌讽齐王纳谏》中邹忌劝谏齐威王成功,最巧妙的说理策略是:(  )', '以自身比美受蔽的切身小事设喻,由浅入深委婉劝谏', ['当朝严厉斥责君王', '写下万字奏折强迫采纳', '请邻国使者代为游说'], '回想“妻私我、妾畏我、客有求于我”的类比推理。', '由家事推及国事,委婉设喻令齐威王心悦诚服广开言路。'],
      [5, '“生于忧患,死于安乐”选自《孟子》,其论证思路最鲜明的特点是:(  )', '先列举六位圣贤逆境成才事例,再由个人推及国家治理', ['只讲故事不下结论', '全文只用诗歌形式', '专门讨论农业种植'], '回顾舜、傅说、胶鬲等例证到“入则无法家拂士”的层层推进。', '由个别到一般、由个人到国家,层层递进得出深刻结论。'],
    ],
    'eng.dialog': [
      [2, '— Graduation is around the corner. How are you feeling? — (  )', 'Excited for high school, though I’ll really miss our class.', ['I graduated ten years ago.', 'The corner is on the left.', 'Yes, it is round.'], 'Express mixed, heartfelt graduation feelings naturally.', 'Looking forward to high school while missing classmates is genuine and natural.'],
      [2, '— Could you give me some advice on how to prepare for the high school entrance exam? — (  )', 'Review your mistake notebook regularly and keep a steady routine.', ['Panic every night.', 'Throw away your notes.', 'Never ask teachers questions.'], 'Offer practical, effective exam preparation advice.', 'Reviewing mistakes and keeping a steady routine is proven exam wisdom.'],
      [3, '— What would you do if you could design a smarter campus for the future? — (  )', 'I’d add solar rooftops and a shared maker lab for every grade.', ['I went to campus yesterday.', 'Our school has three buildings.', 'Yes, I did.'], 'Use the second conditional (“I’d…”) to share an imaginative idea.', '“I’d add solar rooftops and a shared maker lab…” matches the conditional smoothly.'],
      [3, '— I’m worried that senior high math will be much harder than junior high. — (  )', 'It’s a step up, but strong foundations and active questions will carry you through.', ['It’s impossible for anyone to pass.', 'You shouldn’t go to high school.', 'Math never changes.'], 'Reassure with realism and encouragement.', 'Acknowledging the challenge while highlighting foundations and curiosity is encouraging.'],
      [4, '— Why is cross-cultural communication becoming so important today? — (  )', 'Because global teamwork in science, trade, and climate requires mutual understanding.', ['Because everyone speaks one dialect.', 'Because maps are colorful.', 'Because planes are white.'], 'Give a clear, mature reason.', 'Global collaboration depends on mutual cultural understanding.'],
      [5, '— Looking back at junior high, what lesson will you carry into the future? — (  )', 'That setbacks aren’t dead ends—they’re feedback for the next breakthrough.', ['That I never made a mistake.', 'That books are useless.', 'That sleep is unnecessary.'], 'Share a reflective, growth-oriented lesson.', 'Treating setbacks as feedback reflects mature resilience.'],
    ],
    'eng.read': [
      [2, 'Read: "Carbon neutrality means balancing the carbon emissions we produce with the amount we remove from the atmosphere." What does "carbon neutrality" aim for?', 'Net-zero carbon emissions through balance.', ['Stopping all electricity use forever.', 'Producing twice as much carbon.', 'Removing oxygen from the air.'], 'Focus on the word “balancing”.', 'Carbon neutrality balances emitted and removed carbon for net-zero impact.'],
      [3, 'Read: "Archimedes shouted ‘Eureka!’ when he noticed water overflowing from his bath, realizing he could measure an irregular object’s volume by water displacement." What problem did he solve?', 'Measuring the volume of an irregular object.', ['Heating bathwater faster.', 'Building a golden ship.', 'Finding the depth of the ocean.'], 'Look directly after “realizing he could…”.', 'Water displacement allowed him to measure irregular volumes accurately.'],
      [3, 'Read: "Before publishing a study, scientists submit it to peer review, where other experts check the methods and evidence for errors." What is the purpose of peer review?', 'To verify quality and catch errors before publication.', ['To hide results from the public.', 'To speed up printing without reading.', 'To advertise new lab equipment.'], 'Notice “check the methods and evidence for errors”.', 'Peer review ensures scientific reliability by independent expert checking.'],
      [4, 'Read: "Metacognition—thinking about how you think—helps students spot which study strategies actually work instead of just rereading passively." What is an example of metacognition?', 'Evaluating why a problem-solving method failed and adjusting your approach.', ['Highlighting an entire page without thinking.', 'Memorizing without checking understanding.', 'Ignoring quiz feedback.'], 'Connect “thinking about how you think” to active strategy evaluation.', 'Evaluating and adjusting your own strategy is metacognition in action.'],
      [4, 'Read: "Although silk was once a closely guarded secret, today spider-inspired synthetic fibers are being engineered to be lighter than steel yet remarkably tough." What inspires these modern fibers?', 'The structure and strength of spider silk.', ['Heavy iron chains.', 'Cotton candy.', 'Broken glass.'], 'Look for the phrase “spider-inspired”.', 'Engineers draw inspiration from spider silk’s strength-to-weight ratio.'],
      [5, 'Read: "True critical thinking does not mean disagreeing with everything; it means weighing evidence carefully before forming a judgment." How does the author define critical thinking?', 'Carefully evaluating evidence before deciding.', ['Arguing against every opinion automatically.', 'Accepting the loudest claim online.', 'Avoiding making any decision.'], 'Contrast what it “does not mean” with what “it means”.', 'Critical thinking is carefully weighing evidence before judging.'],
    ],
    'poem.apprec': [
      [2, '“醉里挑灯看剑,梦回吹角连营”展现了辛弃疾怎样的壮烈情怀?', '虽已白发闲居,仍日夜渴望驰骋沙场、收复中原的爱国壮志', ['喜欢收藏古代宝剑', '夜里失眠的烦恼', '赞美军营灯光很亮'], '结合“可怜白发生”体会壮志难酬的悲壮。', '挑灯看剑、梦回军营,刻画老将念念不忘抗金复国的赤诚忠心。'],
      [3, '“一蓑烟雨任平生”展现苏轼在《定风波》中面对人生风雨的:', '从容旷达、超然物外的乐观心态', ['害怕被雨淋湿', '后悔没有带雨伞', '抱怨天气预报不准'], '与前句“竹杖芒鞋轻胜马,谁怕”连读体会。', '穿行风雨仍泰然自若,铸就中国文人旷达精神的千古标杆。'],
      [3, '“千古兴亡多少事?悠悠。不尽长江滚滚流”借滚滚长江水抒发:', '历史兴衰无常的深沉慨叹与家国忧思', ['赞美长江航运发达', '感叹江水太浑浊', '描写江南春游之乐'], '辛弃疾登京口北固亭凭吊三国英雄孙权。', '以永恒奔流的长江映衬千古兴亡,苍凉雄浑。'],
      [4, '“峰峦如聚,波涛如怒,山河表里潼关路”中“聚”“怒”二字把静景写活,突出:', '潼关山峰簇拥、黄河咆哮的险要地势与历史沧桑', ['山脉正在移动', '黄河里有很多鱼', '风景柔和宁静'], '张养浩《山坡羊·潼关怀古》名句。', '拟人化动词赋予山河以磅礴气势,为后文“兴,百姓苦;亡,百姓苦”蓄势。'],
      [4, '“忽如一夜春风来,千树万树梨花开”与“山回路转不见君,雪上空留马行处”同出《白雪歌送武判官归京》,前后分别表现:', '奇丽壮美的塞外雪景与绵长不舍的送别深情', ['都是写春天赏花', '都是描写战争胜利', '前后情感完全矛盾'], '兼顾全诗“咏雪”与“送别”双线交织的结构。', '前半以奇喻绘雪之壮美,结尾以留白写别情之绵长。'],
      [5, '“身不得,男儿列,心却比,男儿烈”出自秋瑾《满江红》,展现近代女侠:', '冲破封建束缚、立志救国献身的巾帼豪情', ['羡慕男子服装', '想学习骑马射箭玩乐', '对家庭琐事的抱怨'], '联系鉴湖女侠秋瑾投身民主革命的生平。', '刚烈豪迈的词句彰显巾帼不让须眉的革命气概。'],
    ],
    'poem.famous': [
      [2, '“了却君王天下事”的下一句是:(  )', '赢得生前身后名', ['可怜白发生', '沙场秋点兵', '马作的卢飞快'], '辛弃疾《破阵子》写建功立业的理想高潮。', '“了却君王天下事,赢得生前身后名”气冲霄汉。'],
      [2, '“莫听穿林打叶声”的下一句是:(  )', '何妨吟啸且徐行', ['竹杖芒鞋轻胜马', '一蓑烟雨任平生', '回首向来萧瑟处'], '苏轼《定风波》开篇写遇雨不慌的潇洒气度。', '“何妨吟啸且徐行”尽显从容自在的名士风范。'],
      [3, '下列诗句中,表达“爱国忧民”情怀的是:(  )', '兴,百姓苦;亡,百姓苦', ['春眠不觉晓,处处闻啼鸟', '绿树村边合,青山郭外斜', '人闲桂花落,夜静春山空'], '找出直击民生疾苦的警句。', '张养浩《山坡羊·潼关怀古》一语道破封建王朝兴亡皆苦百姓的真相。'],
      [4, '“生子当如孙仲谋”前一句感叹敌军强大与英雄风采的是:(  )', '天下英雄谁敌手?曹刘', ['年少万兜鍪', '坐断东南战未休', '何处望神州'], '辛弃疾《南乡子·登京口北固亭有怀》。', '“天下英雄谁敌手?曹刘。生子当如孙仲谋”盛赞英雄气概。'],
      [4, '“受任于败军之际”的下一句是:(  )', '奉命于危难之间', ['躬耕于南阳', '苟全性命于乱世', '不求闻达于诸侯'], '诸葛亮《出师表》追忆临危受命的忠诚担当。', '“受任于败军之际,奉命于危难之间”彰显危难时刻的担当精神。'],
      [5, '“三军可夺帅也,匹夫不可夺志也”出自《论语》,强调:(  )', '坚定不移的志向与独立人格比外在权势更不可动摇', ['军队不需要统帅', '普通人不能当将军', '打仗主要靠人数'], '理解“匹夫”(普通人)之志不可轻夺。', '孔子指出即便普通人,只要守住志向气节,任何外力也无法剥夺。'],
    ],
  },
};

export const ENRICH_G6_G9_KPS = {};
export const ENRICH_G6_G9_QS = {};

const KP_META = [
  ['eng.dialog', 'eng', '英语情景对话'],
  ['eng.read', 'eng', '英语趣味阅读'],
  ['poem.apprec', 'poem', '诗词意象赏析'],
  ['poem.famous', 'poem', '名句积累飞花'],
];

const PREFIX_MAP = {
  'math.think': 'mt',
  'chn.extread': 'cr',
  'eng.dialog': 'ed',
  'eng.read': 'er',
  'poem.apprec': 'pa',
  'poem.famous': 'pf',
};

for (const [key, spec] of Object.entries(ENRICH_G6_G9_SPEC)) {
  ENRICH_G6_G9_KPS[key] = KP_META.map(([sfx, subject, name]) => ({ id: `${key}.${sfx}`, subject, name }));
  const qs = [];
  for (const [sfx, items] of Object.entries(spec)) {
    const kp = `${key}.${sfx}`;
    const lang = sfx.startsWith('eng.') ? 'en' : undefined;
    const prefix = `${key}x${PREFIX_MAP[sfx] || sfx.replace('.', '')}`;
    items.forEach(([diff, stem, correct, wrongs, h1, h2], idx) => {
      qs.push(mkQ(`${prefix}${String(idx + 1).padStart(2, '0')}`, kp, diff, stem, correct, wrongs, h1, h2, lang));
    });
  }
  ENRICH_G6_G9_QS[key] = qs;
}
