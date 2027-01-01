// All bilingual words. Each text is [zh, en].
window.TXT = {
  cols: [['白','white'],['红','red'],['绿','green'],['黄','yellow'],['橙','orange'],['蓝','blue']],
  ui: {
    brand: ['魔方入门','Cube from zero'], nav_start: ['认识魔方','Basics'], nav_learn: ['课程','Lessons'], nav_solve: ['还原我的魔方','Solve mine'],
    watch: ['看演示','Watch'], mine: ['我来转','My turn'], prev: ['上一步','Back'], next: ['下一步','Next'], play: ['播放','Play'], pause: ['暂停','Pause'], again: ['重来','Restart'],
    under: ['看底面','See below'], front: ['回正面','Reset view'], speed: ['速度','Speed'], slow: ['慢','Slow'], mid: ['中','Medium'], fast: ['快','Fast'],
    done: ['这一段完成了','Sequence complete'], mineTip: ['在魔方上拖动来转层，或点下面的按钮','Drag a layer on the cube, or use the buttons below'],
    right: ['对了','Correct'], nextMove: ['轮到这一步','Do this move'], lessonDone: ['学会了，下一课','Got it, next lesson'], finished: ['已学会','Learned'],
    tries: ['试试看','Try it'], algo: ['公式','Algorithm'], goal: ['目标','Goal'],
    level: ['选择方法','Choose a method'], startSolve: ['开始还原','Start solving'], example: ['没有魔方？用随机打乱试试','No cube at hand? Try a random scramble'],
    clear: ['清空','Clear'], clearAll: ['清空全部','Clear all'], photo: ['拍照或选图','Take or pick a photo'], live: ['打开摄像头','Open camera'], stop: ['关闭摄像头','Close camera'],
    video: ['录视频或选视频','Record or pick a video'],
    capture: ['拍下这一面','Capture this face'], use: ['识别这一面','Read this face'], cancel: ['取消','Cancel'], zoom: ['缩放','Zoom'],
    edit: ['重新录入','Enter colours again'], check: ['检查我的魔方','Check my cube'], skipTo: ['跳到这一阶段','Jump to this stage'],
    nofill: ['还有 {n} 格没填','{n} stickers still empty'], ready: ['颜色合理，可以还原','Colours are valid and solvable'],
    flip: ['镜像','Mirror']
  },
  faces: [['上','Top'],['右','Right'],['前','Front'],['下','Bottom'],['左','Left'],['后','Back']],
  // how to present each face while scanning
  hold: [
    ['白色中心朝向你，绿色面在下方','White centre towards you, green side below it'],
    ['红色中心朝向你，白色面在上方','Red centre towards you, white side above it'],
    ['绿色中心朝向你，白色面在上方','Green centre towards you, white side above it'],
    ['黄色中心朝向你，绿色面在上方','Yellow centre towards you, green side above it'],
    ['橙色中心朝向你，白色面在上方','Orange centre towards you, white side above it'],
    ['蓝色中心朝向你，白色面在上方','Blue centre towards you, white side above it']
  ],
  err: {
    count: ['每种颜色应该正好 9 格，现在：','Each colour needs exactly 9 stickers. Right now: '],
    piece: ['标出的这一块不存在：真魔方上没有这种颜色组合。检查这几格。','The marked piece cannot exist: no real cube piece has these colours. Check these stickers.'],
    twice: ['标出的这一块出现了两次。检查这几格。','The marked piece appears twice. Check these stickers.'],
    twist: ['有一个角块的颜色方向不对。先核对各个角；如果录入无误，说明这个角被掰转过，需要用手拧回来。','One corner is twisted. Check the corners first; if your entry is right, a corner was physically twisted and must be turned back by hand.'],
    flip: ['有一个棱块的两种颜色反了。先核对各条棱；如果录入无误，说明魔方被拆开后装错过。','One edge has its two colours swapped. Check the edges first; if your entry is right, the cube was reassembled wrongly.'],
    parity: ['有两块的位置互换了。通常是两格颜色看错；如果录入无误，说明魔方被拆开后装错过。','Two pieces are swapped. Usually two stickers were misread; if your entry is right, the cube was reassembled wrongly.']
  },
  // plain-language moves, from the viewer's seat
  moves: {
    U: ['最上层往左转（从上面看是顺时针）','Top layer to the left (clockwise from above)'], "U'": ['最上层往右转（从上面看是逆时针）','Top layer to the right (anticlockwise from above)'],
    D: ['最下层往右转','Bottom layer to the right'], "D'": ['最下层往左转','Bottom layer to the left'],
    R: ['右层往上转','Right layer up'], "R'": ['右层往下转','Right layer down'], L: ['左层往下转','Left layer down'], "L'": ['左层往上转','Left layer up'],
    F: ['前面顺时针转','Front face clockwise'], "F'": ['前面逆时针转','Front face anticlockwise'],
    B: ['后层转：顶上的那排往左倒','Back layer: its top row falls to the left'], "B'": ['后层转：顶上的那排往右倒','Back layer: its top row falls to the right'],
    M: ['中间竖层往下转','Middle slice down'], "M'": ['中间竖层往上转','Middle slice up'],
    r: ['右边两层一起往上转','Right two layers up'], "r'": ['右边两层一起往下转','Right two layers down'],
    f: ['前面两层一起顺时针转','Front two layers clockwise'], "f'": ['前面两层一起逆时针转','Front two layers anticlockwise'],
    x: ['整个魔方往上翻','Whole cube tips up'], "x'": ['整个魔方往下翻','Whole cube tips down'],
    y: ['整个魔方往左转，右面变成前面','Turn the whole cube left: the right side becomes the front'], "y'": ['整个魔方往右转，左面变成前面','Turn the whole cube right: the left side becomes the front'],
    z: ['整个魔方顺时针侧翻','Whole cube rolls clockwise'], "z'": ['整个魔方逆时针侧翻','Whole cube rolls anticlockwise']
  },
  two: { U:['最上层转半圈','Top layer half a turn'], D:['最下层转半圈','Bottom layer half a turn'], R:['右层转半圈','Right layer half a turn'], L:['左层转半圈','Left layer half a turn'], F:['前面转半圈','Front face half a turn'], B:['后层转半圈','Back layer half a turn'], M:['中间竖层转半圈','Middle slice half a turn'], x:['整个魔方前后翻半圈','Tip the whole cube over, half a turn'], y:['整个魔方转半圈，后面变成前面','Turn the whole cube half way: the back becomes the front'], z:['整个魔方侧翻半圈，上下对调','Roll the whole cube half a turn: top and bottom swap'], r:['右边两层转半圈','Right two layers half a turn'], f:['前面两层转半圈','Front two layers half a turn'] },
  basics: [
    { id: 'what', t: ['魔方是什么','What a cube is'], show: 'solved', body: [
      ['三阶魔方有 6 个面，每面 9 格。打乱后，把每一面都转回同一种颜色，就叫还原。','A 3×3 cube has six faces of nine stickers. Once it is scrambled, solving it means bringing every face back to a single colour.'],
      ['不需要数学，也不需要天赋。你只要认识几种块，再记住几条固定的转法。大多数人第一次完整还原要花几个晚上，之后就不会忘。','You need no maths and no special talent: just learn the kinds of piece and a handful of fixed turning sequences. Expect the first full solve to take a few evenings.'],
      ['在魔方外面拖动可以换角度看，在魔方上拖动可以转层。先随便玩一玩。','Drag beside the cube to look around it. Drag on the cube to turn a layer. Play with it a little first.']] },
    { id: 'pieces', t: ['三种块：中心、棱、角','Three kinds of piece'], show: 'pieces', body: [
      ['魔方不是 54 个独立的色块，而是 26 个小块拼成的。还原的是“块”，不是“面”。','A cube is not 54 loose stickers. It is 26 small pieces. You solve pieces, not faces.']],
      kinds: [['centers',['中心块 · 6 个','Centres · 6'],['只有 1 种颜色，6 个中心之间的相对位置永远不变：白对黄、红对橙、绿对蓝。转中间层时它们会一起动，但谁对着谁不会变。中心是什么颜色，这一面最后就是什么颜色。','One colour each, and they never move relative to each other. Turning a middle layer carries them around together, but opposite centres stay opposite. The centre tells you the final colour of its face.']],
        ['edges',['棱块 · 12 个','Edges · 12'],['有 2 种颜色，位于两个面之间。','Two colours each, sitting between two faces.']],
        ['corners',['角块 · 8 个','Corners · 8'],['有 3 种颜色，位于三个面相交的地方。角块永远是角块，不会变成棱块。','Three colours each, where three faces meet. A corner always stays a corner and never becomes an edge.']]] },
    { id: 'colours', t: ['颜色与拿法','Colours and how to hold it'], show: 'solved', body: [
      ['标准配色里，白对黄、红对橙、绿对蓝。白色朝上、绿色朝前时，红色在右边。','On a standard cube white is opposite yellow, red opposite orange, green opposite blue. With white on top and green in front, red is on the right.'],
      ['说“前面”时，指的是正对你的那一面。除非提示要整体转动魔方，否则拿法不要变。这是新手最容易出错的地方。','“Front” is the face pointing at you. Keep your grip the same unless told to turn the whole cube. Losing your grip is the most common beginner mistake.']] },
    { id: 'notation', t: ['看懂转动符号','Reading the move letters'], show: 'solved', body: [
      ['每个字母代表一层，单独一个字母是顺时针转 90°。','Each letter is a layer. A letter alone means a quarter turn clockwise.'],
      ['加撇（R\'）是逆时针，加 2（R2）是转半圈。顺时针是指“正对着那一面看”的方向，所以左层 L 是往下转，右层 R 是往上转。','A prime mark (R\') means anticlockwise, and a 2 (R2) means half a turn. Clockwise is judged looking straight at that face, which is why L goes down while R goes up.'],
      ['点一个按钮，看魔方怎么转。','Press a button and watch the cube.']],
      groups: [[['六个面','Six faces'],["R","R'","L","L'","U","U'","D","D'","F","F'","B","B'"]],[['进阶才用','Later levels'],["M","M'","r","r'","f","f'"]],[['转动整个魔方','Turning the whole cube'],["y","y'","x","x'"]]] },
    { id: 'first', t: ['第一条公式：右手四步','Your first sequence'], show: 'play', alg: "R U R' U'", body: [
      ['R U R\' U\' 是魔方里最常用的一组动作。先看一遍演示，再切到“我来转”自己做，转错了会告诉你错在哪。','R U R\' U\' is the most used sequence in cubing. Watch it once, then switch to My turn. If you slip, you will be told what went wrong.'],
      ['有个小秘密：从还原状态开始，把它连做 6 遍，魔方会自己变回原样。','A small secret: start from a solved cube, repeat it six times, and the cube returns to solved.']], six: 1 },
    { id: 'plan', t: ['还原的思路','The plan'], show: 'plan', body: [
      ['像盖楼一样，一层一层来。每一步的公式都保护已经做好的部分。中途下层被打乱是正常的，把公式做完它就会回来。','Build it like a house, layer by layer. Each sequence protects what is already done. If the lower layers look broken half-way through, finish the sequence and they come back.']],
      plan: [['cross',['底面白十字','White cross']],['f1',['第一层','First layer']],['f2',['第二层','Second layer']],['oll',['顶面全黄','Yellow top']],['solved',['全部还原','Solved']]] }
  ],
  levels: [
    { n: 1, t: ['层先法','Layer by layer'], sub: ['零基础从这里开始 · 7 步','Start here · 7 steps'] },
    { n: 2, t: ['过渡到 CFOP','Towards CFOP'], sub: ['更快的前两层，顶层沿用第一级','Faster first two layers, same last layer'] },
    { n: 3, t: ['简化 CFOP','Simplified CFOP'], sub: ['两步顶面 + 两步归位','Two-step top, two-step finish'] }
  ],
  // lessons: mask = which stickers stay coloured; cases play inverse(alg) -> alg
  lessons: [
    { lv: 1, id: 'daisy', t: ['小花：白棱围住黄中心','The daisy'], mask: 'daisy', body: [['黄色中心朝上。把 4 个带白色的棱块转到黄中心四周，白色朝上，像一朵小花。这一步没有公式，慢慢试。','Hold the yellow centre on top. Bring the four edges that carry white around it, white facing up, like a flower. There is no formula here. Take your time.'],['要把花瓣送上去之前，先转顶层 U，让空位对准它，免得把已有的花瓣挤走。','Before lifting a petal, turn the top so an empty spot is waiting. Otherwise you push out a petal you already have.']],
      cases: [[['白棱在右侧中层，白色朝前','Edge at middle right, white facing you'],"R"],[['白棱在左侧中层，白色朝前','Edge at middle left, white facing you'],"L'"],[['白棱在前面下方，白色朝前','Edge at bottom front, white facing you'],"F' U' R"]] },
    { lv: 1, id: 'cross', t: ['白十字','White cross'], mask: 'cross', body: [['转顶层，让花瓣侧面的颜色和它下面的中心颜色一样，然后这一面转半圈（F2）。4 个花瓣都做一次，白十字就到了底面。','Turn the top until the side colour of a petal matches the centre below it, then turn that face half a turn (F2). Do all four, and the white cross lands on the bottom.']],
      cases: [[['颜色对上之后','Once the colours match'],"F2"]] },
    { lv: 1, id: 'corners', t: ['白角归位，完成第一层','White corners'], mask: 'f1', body: [['在顶层找一个带白色的角块，转 U 让它停在目标位置的正上方：它的另外两种颜色，就是下面两个中心的颜色。让这个位置处在右前方，再看白色朝哪边。','Find a white corner in the top layer. Turn U until it sits right above its home: its other two colours match the two centres below. Keep that spot at front right, then see where white points.'],['如果白角卡在底层但位置不对，把它转到右前方，做一次 R U R\' 把它请出来。','If a white corner is stuck in the bottom layer in the wrong place, hold it at front right and do R U R\' to lift it out.']],
      cases: [[['白色朝右','White faces right'],"R U R'"],[['白色朝前','White faces you'],"F' U' F"],[['白色朝上','White faces up'],"R U2 R' U' R U R'"]] },
    { lv: 1, id: 'middle', t: ['第二层棱块','Middle layer edges'], mask: 'f2', body: [['在顶层找一个没有黄色的棱块，转 U 让它的侧面颜色和前面中心一致，看起来像一个倒 T。再看它朝上的颜色，是右边中心的颜色还是左边的。','Find a top-layer edge without yellow. Turn U until its side colour matches the front centre. Then look at its top colour: does it match the right centre or the left one?'],['如果顶层找不到这样的棱块，说明它卡在第二层。把它放到右前方，做一次“往右”公式，它就会到顶层。','If none is left on top but the layer is not done, one is stuck in the middle. Hold it at front right and do the right-hand formula once to bring it up.']],
      cases: [[['要去右边','Goes to the right'],"U R U' R' U' F' U F"],[['要去左边','Goes to the left'],"U' L' U L U F U' F'"]] },
    { lv: 1, id: 'ycross', t: ['顶面黄十字','Yellow cross'], mask: 'eo', body: [['只看顶面的 4 个棱块，不用管角块。用同一条公式：点 → 拐角 → 一字 → 十字，最多做 3 遍。每遍之前先摆好方向。','Look only at the four top edges and ignore the corners. One formula takes you dot → L → line → cross, three times at most. Set the right direction before each one.']],
      cases: [[['一字：横着放','Line: hold it horizontal'],"F R U R' U' F'"],[['拐角：放在左后方','L shape: keep it at back left'],"F R U R' U' F' F R U R' U' F'"]] },
    { lv: 1, id: 'yedges', t: ['顶层棱块对齐侧面','Match the top edges'], mask: 'll', body: [['转顶层，直到至少两个棱块的侧面颜色和中心对上。如果对上的两个相邻，把它们放在后面和右面，做公式。','Turn the top until at least two edges match their side centres. If the two are next to each other, hold them at the back and the right, then do the formula.'],['如果对上的两个相对，把它们放在前后，做一次公式后重新找，就会变成相邻的情况。','If the two are opposite, hold them front and back, do the formula once and look again. They will now be next to each other.']],
      cases: [[['对好的在后面和右面','Matched ones at back and right'],"R U R' U R U2 R' U"]] },
    { lv: 1, id: 'ycorners', t: ['顶层角块归位','Place the top corners'], mask: 'll', body: [['找一个位置正确的角块：它的三种颜色和旁边三个中心一致，方向歪着也没关系。把它放在右前方，做公式，另外三个角会轮换。','Find a corner that is in the right place: its three colours match the three centres around it, even if twisted. Hold it at front right and do the formula. The other three rotate places.'],['一个正确的都没有时，随便哪面朝前做一次，就会出现一个。','If none is right, do the formula once from any side and one will appear.']],
      cases: [[['正确的角在右前方','Correct corner at front right'],"U R U' L' U R' U' L"]] },
    { lv: 1, id: 'twist', t: ['转正角块，完成！','Twist the corners and finish'], mask: 'full', body: [['把一个没朝上的黄角放在右前上方，重复做 R\' D\' R D，直到黄色朝上（2 遍或 4 遍）。然后只转顶层 U，把下一个歪角带过来，继续。','Put a corner whose yellow is not on top at the upper front right. Repeat R\' D\' R D until its yellow faces up, two or four times. Then turn only the top to bring the next one, and carry on.'],['中途下面两层会乱，别慌，也千万不要换拿法。所有角转正后，下面会自动恢复。','The lower layers will look scrambled on the way. Do not panic and do not change your grip. They come back once every corner is right.']],
      cases: [[['完整示范：两个角','Full example: two corners'],"R' D' R D R' D' R D U R' D' R D R' D' R D R' D' R D R' D' R D U'"]] },
    { lv: 2, id: 'xcross', t: ['直接做底部十字','Cross straight on the bottom'], mask: 'cross', body: [['不再先做小花，而是把白棱直接送到底面，大多数情况 8 步以内。白色全程朝下，就不用翻魔方了。','Skip the daisy and place white edges straight on the bottom, in eight moves or fewer. Keep white down the whole time so you never flip the cube.'],['诀窍：只要 4 条棱的相对顺序正确（白面朝你时，顺时针为绿、橙、蓝、红），最后转一下 D 就全部对齐。','The trick: get the four edges in the right order relative to each other. One final D turn then lines them all up.']],
      cases: [[['白棱在右侧中层，白色朝右','Edge at middle right, white facing right'],"F"],[['白棱在顶层，白色朝前','Edge on top, white facing you'],"U' R' F R"]] },
    { lv: 2, id: 'f2l', t: ['F2L：角和棱一起放','F2L: corner and edge together'], mask: 'f2', body: [['第一级里角块和棱块分两次放。现在先在顶层把它们配成一对，再一次插进去。这是提速最明显的一步。','At level 1 you placed corners and edges separately. Now pair them up in the top layer and slot both at once. This is where you gain the most speed.'],['别死记 41 种情况。先认出下面 4 种基本插入，其他情况都是先把它们拆开，再凑成这 4 种之一。','Do not memorise all 41 cases. Know these four basic insertions. Everything else is about separating the two pieces and turning them into one of these.']],
      cases: [[['已配对，从右边插入','Paired, insert from the right'],"U R U' R'"],[['已配对，从前面插入','Paired, insert from the front'],"U' F' U F"],[['分开，三步插入（右）','Split, three-move insert (right)'],"R U R'"],[['分开，三步插入（前）','Split, three-move insert (front)'],"F' U' F"]] },
    { lv: 2, id: 'll2', t: ['顶层：沿用第一级','Last layer: same as level 1'], mask: 'full', body: [['前两层练熟后，顶层先用你已经会的四步完成。等 F2L 基本不用停下来想了，再进入第三级。','While you get used to F2L, finish with the four last-layer steps you already know. Move to level 3 once you rarely stop to think during F2L.']],
      cases: [[['复习：黄十字','Review: yellow cross'],"F R U R' U' F'"],[['复习：棱块换位','Review: swap edges'],"R U R' U R U2 R' U"]] },
    { lv: 3, id: 'oll1', t: ['OLL 第一步：黄十字','OLL step one: cross'], mask: 'eo', body: [['和第一级的区别是拐角有了专用公式，不用做两遍。小写 f 表示前面两层一起转。注意拿法：这里拐角放在右前方，和第一级的左后方不同。','The difference from level 1: the L shape gets its own formula, so you do it once. A lowercase f turns the front two layers together. Note the grip: front right here, not back left.']],
      cases: [[['一字（横放）','Line (horizontal)'],"F R U R' U' F'"],[['拐角（右前方）','L shape (front right)'],"f R U R' U' f'"],[['点','Dot'],"F R U R' U' F' f R U R' U' f'"]] },
    { lv: 3, id: 'oll2', t: ['OLL 第二步：顶面全黄','OLL step two: all yellow'], mask: 'oll', body: [['十字做好后，角块只有 7 种情况。先学小鱼和反小鱼，它们最常见，连做几次也能解决其他情况。做之前，先转顶层摆成和 3D 图一样的方向。','With the cross done there are only seven corner cases. Learn Sune and Antisune first. They come up most, and repeating them solves the others too. Before you start, turn the top until it looks like the 3D cube.']],
      cases: [[['小鱼','Sune'],"R U R' U R U2 R'"],[['反小鱼','Antisune'],"R U2 R' U' R U' R'"],[['双向（H）','H'],"R U2 R' U' R U R' U' R U' R'"],[['单向（Pi）','Pi'],"R U2 R2 U' R2 U' R2 U2 R"],[['车灯','Headlights'],"R2 D R' U2 R D' R' U2 R'"],[['T 形','T shape'],"r U R' U' r' F R F'"],[['对角','Bow tie'],"F' r U R' U' r' F R"]] },
    { lv: 3, id: 'pll1', t: ['PLL 第一步：角块归位','PLL step one: corners'], mask: 'll', body: [['看每个侧面顶层的两个角。如果某一面两个角同色，这叫“车灯”，把它放在左边，做 T 公式。四面都没有车灯，就做 Y 公式。','Look at the two top corners on each side. If one side shows a matching pair (headlights), hold it on the left and do the T formula. If no side has a pair, do the Y formula.']],
      cases: [[['车灯在左（T）','Headlights on the left (T)'],"R U R' U' R' F R2 U' R' U' R U R' F'"],[['没有车灯（Y）','No headlights (Y)'],"F R U' R' U' R U R' F' R U R' U' R' F R F'"]] },
    { lv: 3, id: 'pll2', t: ['PLL 第二步：棱块归位','PLL step two: edges'], mask: 'll', body: [['只剩棱块。如果有一面已经完成，把它放在后面，另外三条棱做顺时针或逆时针轮换。一面都没完成时，是两两对换。','Only edges remain. If one side is finished, hold it at the back and cycle the other three. If no side is finished, edges swap in pairs.'],['M 是中间竖层，方向跟着 L，也就是往下。','M is the middle slice and follows L, so it goes down.']],
      cases: [[['三棱轮换（Ua）','Three edges (Ua)'],"R U' R U R U R U' R' U' R2"],[['反向轮换（Ub）','Other way (Ub)'],"R2 U R U R' U' R' U' R' U R'"],[['对面互换（H）','Opposite swap (H)'],"M2 U M2 U2 M2 U M2"],[['相邻互换（Z）','Adjacent swap (Z)'],"M' U M2 U M2 U M' U2 M2 U'"]] }
  ],
  stages: {
    hold: ['摆好拿法','Set your grip'], daisy: ['小花','Daisy'], cross: ['白十字','White cross'], xcross: ['底部十字','Cross'], corners: ['白角','White corners'], middle: ['第二层','Middle layer'], f2l: ['前两层 F2L','First two layers'],
    ycross: ['黄十字','Yellow cross'], yedges: ['顶层棱块','Top edges'], ycorners: ['顶层角块归位','Place corners'], twist: ['转正角块','Twist corners'], oll1: ['OLL 十字','OLL cross'], oll2: ['OLL 顶面','OLL top'], pll1: ['PLL 角块','PLL corners'], pll2: ['PLL 棱块','PLL edges']
  },
  why: {
    'hold:hold': ['现在白色朝上、绿色朝前。把整个魔方侧翻半圈，让黄色朝上，绿色仍然朝前。后面白色一直在底下。','White is on top and green in front. Roll the whole cube half a turn so yellow is on top and green still faces you. White stays at the bottom from here on.'],
    'daisy:petal': ['把标出的白棱送到黄中心旁边，白色朝上。这是第 {0} 片花瓣。','Bring the marked white edge next to the yellow centre, white facing up. This is petal {0} of 4.'],
    'cross:drop': ['让标出的花瓣对上{c0}中心，再转半圈，把它送到底面。','Line the marked petal up with the {c0} centre, then turn half way to send it to the bottom.'],
    'xcross:direct': ['把 4 条白棱直接放到底面，并和侧面中心对齐。','Place all four white edges on the bottom, matched with the side centres.'],
    'corners:right': ['标出的角块来到目标位置上方，白色朝右，所以用右手插入。','The marked corner sits above its home with white facing right, so insert it with the right hand.'],
    'corners:front': ['标出的角块来到目标位置上方，白色朝前，所以从前面插入。','The marked corner sits above its home with white facing you, so insert it from the front.'],
    'corners:up': ['标出的角块白色朝上，先把它转成侧面朝向，再插入。','White faces up on the marked corner, so tip it sideways first, then insert it.'],
    'corners:eject': ['标出的白角卡在底层错误的位置，先把它请到顶层。','The marked white corner is stuck in the bottom layer. Lift it out first.'],
    'middle:right': ['标出的棱块对上前面中心后，要去右边。','The marked edge matches the front centre and goes to the right.'],
    'middle:left': ['标出的棱块对上前面中心后，要去左边。','The marked edge matches the front centre and goes to the left.'],
    'middle:eject': ['标出的棱块卡在第二层错误的位置，先把它请到顶层。','The marked edge is stuck in the middle layer. Bring it to the top first.'],
    'f2l:pair': ['把标出的{c0}{c1}角块和棱块配成一对，一起放进右前方的位置。','Pair up the marked {c0}-{c1} corner and edge, and slot them together at front right.'],
    'ycross:dot': ['顶面只有黄色中心一个点，任意方向做一遍。','Only the yellow centre shows on top. Do the formula from any side.'],
    'ycross:ell': ['顶面黄棱是拐角，放在左后方再做。','The yellow edges form an L. Keep it at back left, then do the formula.'],
    'ycross:line': ['顶面黄棱是一字，横着放再做，十字就出来了。','The yellow edges form a line. Hold it horizontal and the formula gives you the cross.'],
    'yedges:adj': ['两个相邻的棱块已对上中心，放在后面和右面，交换另外两个。','Two neighbouring edges match. Hold them at the back and right, and swap the other two.'],
    'yedges:opp': ['对上的两个棱块相对，先做一次，把它变成相邻的情况。','The two matching edges are opposite. Do it once to turn this into the neighbouring case.'],
    'yedges:auf': ['棱块顺序已经对了，转一下顶层对齐。','The edges are in order. Just turn the top to line them up.'],
    'ycorners:one': ['标出的角块位置正确，放在右前方，轮换另外三个。','The marked corner is in place. Keep it at front right and cycle the other three.'],
    'ycorners:none': ['还没有位置正确的角块，直接做一次，就会出现一个。','No corner is in place yet. Do the formula once and one will be.'],
    'twist:two': ['把标出的角块转正：R\' D\' R D 做两遍。之后不要换拿法。','Turn the marked corner upright: R\' D\' R D twice. Keep your grip afterwards.'],
    'twist:four': ['把标出的角块转正：R\' D\' R D 做四遍。之后不要换拿法。','Turn the marked corner upright: R\' D\' R D four times. Keep your grip afterwards.'],
    'twist:auf': ['最后转一下顶层，还原！','One last turn of the top and it is solved!'],
    'oll1:line': ['一字横放，一遍得到黄十字。','Line held horizontal: one pass gives the yellow cross.'], 'oll1:ell': ['拐角放在右前方，用小写 f 公式。','L shape at front right: use the lowercase f formula.'], 'oll1:dot': ['只有一个点：两条公式连着做。','Just a dot: do both formulas back to back.'],
    'oll2:sune': ['小鱼：只有一个黄角朝上。','Sune: just one yellow corner faces up.'], 'oll2:anti': ['反小鱼：只有一个黄角朝上。','Antisune: just one yellow corner faces up.'], 'oll2:h': ['H 形：没有黄角朝上，两两朝向相对的两侧。','H: no yellow corner faces up, and they point to opposite sides in pairs.'], 'oll2:pi': ['Pi 形：没有黄角朝上，有一侧是一对。','Pi: no yellow corner faces up, and one side shows a pair.'], 'oll2:head': ['车灯：两个没朝上的黄角朝同一侧。','Headlights: two yellow stickers face the same side.'], 'oll2:t': ['T 形：两个没朝上的黄角朝相反两侧。','T shape: two yellow stickers face opposite sides.'], 'oll2:bow': ['对角：两个已朝上的黄角在对角线上。','Bow tie: the two upright corners are diagonal.'],
    'pll1:adj': ['有一面的两个角同色，把它放在左边，做 T 公式。','One side has matching corners. Hold it on the left and do the T formula.'], 'pll1:diag': ['没有一面的角同色，做 Y 公式。','No side has matching corners. Do the Y formula.'],
    'pll2:ua': ['后面已完成，轮换另外三条棱。','The back is done. Cycle the other three edges.'], 'pll2:ub': ['后面已完成，反方向轮换另外三条棱。','The back is done. Cycle the other three the other way.'], 'pll2:hh': ['相对的棱块两两互换。','Opposite edges swap in pairs.'], 'pll2:zz': ['相邻的棱块两两互换。','Neighbouring edges swap in pairs.'], 'pll2:auf': ['最后转一下顶层，还原！','One last turn of the top and it is solved!']
  }
};
