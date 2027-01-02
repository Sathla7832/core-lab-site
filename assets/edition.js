(() => {
  // The HTML remains the English fallback. Translate text nodes, preserving form
  // state, scientific notation, and event handlers on the surrounding markup.
  const phrases = new Map([
    ["How does a change in coordination affect a catalyst? In one study, we followed changes in the bonds around nickel during oxygen evolution.","How does a change in coordination affect a catalyst? In one study, we followed changes in the bonds around nickel during oxygen evolution.","配位の変化は触媒にどう影響するのでしょうか。酸素発生に伴うニッケル周囲の結合の変化を調べました。"],
    ["What happens to a catalyst under an applied voltage? We used synchrotron X-rays to study palladium inserted between BiOCl layers during urea synthesis.","What happens to a catalyst under an applied voltage? We used synchrotron X-rays to study palladium inserted between BiOCl layers during urea synthesis.","電圧を加えると触媒はどう変わるのでしょうか。尿素合成中に、BiOCl 層間にパラジウムを挿入した触媒を放射光 X 線で調べました。"],
    ["Can we lower the voltage needed for water electrolysis without sacrificing stability? We studied a single layer of ruthenium oxide in acidic conditions.","Can we lower the voltage needed for water electrolysis without sacrificing stability? We studied a single layer of ruthenium oxide in acidic conditions.","安定性を保ちながら水電解に必要な電圧を下げられるでしょうか。酸性条件で酸化ルテニウム単層を調べました。"],
    ["Research question","研究問題","研究の問い"],
    ["Browse publications","瀏覽論文","論文一覧"],
    ["Read the feature article","閱讀專文","紹介記事を読む"],
    ["Read our paper","閱讀論文","論文を読む"],
    ["We welcome joint projects in electrocatalysis, energy materials and operando X-ray spectroscopy. To discuss a material, a measurement or an academic exchange, email Prof. Chang with your research question.","歡迎來信討論研究合作。","電極触媒、エネルギー材料、オペランド X 線分光に関する共同研究を歓迎します。試料の評価や測定、学術交流について、研究課題を添えてご連絡ください。"],
    ["Home","首頁","ホーム"],
    ["Research","研究方向","研究内容"],
    ["Members","研究成員","メンバー"],
    ["Collaborators","合作學者","研究交流"],
    ["Publications","學術論文","論文"],
    ["News","最新消息","お知らせ"],
    ["Courses","課程","講義"],
    ["Join","加入我們","参加案内"],
    ["Login","登入","ログイン"],
    ["Menu","選單","メニュー"],
    ["Main menu","主選單","メインメニュー"],
    ["Skip to main content","跳至主要內容","本文へ移動"],
    ["Feng Chia University","逢甲大學","逢甲大学"],
    ["Materials Science and Engineering","材料科學與工程學系","材料科学・工学科"],
    ["Principal investigator","實驗室主持人","研究代表者"],
    ["Join the lab","加入實驗室","参加案内"],
    ["Contact","聯絡我們","お問い合わせ"],
    ["Back to top ↑","回到頂端 ↑","ページ上部へ ↑"],
    ["Taiwan × Japan","臺灣 × 日本","台湾 × 日本"],
    ["Taiwan","臺灣","台湾"],
    ["Japan","日本","日本"],
    ["What we study","我們的研究","研究テーマ"],
    ["We track changes in catalysts as reactions happen. These observations guide the design of materials for cleaner fuels and energy storage.","我們追蹤催化劑在反應中的變化，據此設計用於潔淨燃料與儲能的新材料。","反応中の触媒の変化を追跡し、クリーン燃料の製造やエネルギー貯蔵に役立つ材料の設計につなげます。"],
    ["Catalyst design","催化劑設計","触媒設計"],
    ["Operando spectroscopy","操作中光譜分析","オペランド分光"],
    ["Energy conversion","能源轉換","エネルギー変換"],
    ["Research highlight","精選研究","研究ハイライト"],
    ["How palladium helps a catalyst make urea","鈀如何促進尿素的電合成","パラジウムが尿素の電解合成を促す仕組み"],
    ["Using operando synchrotron X-ray spectroscopy, we studied how inserting palladium between layers of BiOCl promotes urea electrosynthesis under ambient conditions. Taiwan New Discoveries featured this work.","我們利用同步輻射 X 光光譜，研究在 BiOCl 層間插入鈀，如何促進常溫常壓下的尿素電合成。這項成果獲 Taiwan New Discoveries 專文介紹。","放射光を用いたオペランド X 線分光により、BiOCl 層間へのパラジウム挿入が常温常圧下の尿素電解合成を促す仕組みを調べました。本研究は Taiwan New Discoveries で紹介されました。"],
    ["Explore the operando cell →","認識操作中量測池 →","オペランド測定セルを見る →"],
    ["Read the feature","閱讀專文","紹介記事"],
    ["Read the paper","閱讀論文","論文を読む"],
    ["Academic exchange","學術交流","学術交流"],
    ["Research across borders","從臺灣到日本的研究交流","台湾と日本をつなぐ研究交流"],
    ["At the 2026 Kyushu University and Feng Chia University workshop, Yu-Chung Chang discussed how synthesis, spectroscopy and interface engineering inform the design of energy materials.","在 2026 年九州大學與逢甲大學的跨領域工作坊，張又中老師分享了如何結合合成、光譜分析與界面工程設計能源材料。","2026 年の九州大学・逢甲大学の学際ワークショップで、張又中は材料合成、分光分析、界面工学を組み合わせたエネルギー材料の設計について講演しました。"],
    ["Explore academic exchange →","查看交流紀錄 →","交流の記録を見る →"],
    ["Latest","近期動態","近況"],
    ["News & updates","最新消息","お知らせ"],
    ["All news","全部消息","一覧へ"],
    ["Conferences and seminars","研討會與演講","学会・セミナー"],
    ["IUMRS-ICA 2026 (Poster Judge, B4 and A6 Sessions)","IUMRS-ICA 2026 海報評審（B4、A6）","IUMRS-ICA 2026 ポスター審査（B4・A6）"],
    ["Prof. Yu-Chung Chang served as a poster judge for the B4 and A6 sessions at IUMRS-ICA 2026, held at ICC Tainan, Taiwan.","張又中老師在大臺南會展中心舉行的 IUMRS-ICA 2026 擔任 B4 與 A6 場次的海報評審。","台南の ICC Tainan で開催された IUMRS-ICA 2026 で、張又中が B4・A6 セッションのポスター審査を担当しました。"],
    ["21st National Hydrogen Energy and Fuel Cell Conference (Poster Judge)","第 21 屆全國氫能與燃料電池研討會海報評審","第21回台湾水素エネルギー・燃料電池学会 ポスター審査"],
    ["Prof. Yu-Chung Chang served as a poster judge at the 2026 conference, held at the International Building, National Taiwan University of Science and Technology, Taipei, Taiwan.","張又中老師在臺灣科技大學國際大樓舉行的研討會中擔任海報評審。","台北の台湾科技大学国際ビルで開かれた学会で、張又中がポスター審査を担当しました。"],
    ["International Conference on Advanced Plasma for Semiconductors 2026 (Session Chair)","2026 半導體先進電漿國際研討會主持人","半導体向け先進プラズマ国際会議 2026 座長"],
    ["Prof. Yu-Chung Chang chaired a session at ICAPS 2026, held at Feng Chia University in Taichung, Taiwan.","張又中老師在逢甲大學主辦的 ICAPS 2026 擔任場次主持人。","逢甲大学で開催された ICAPS 2026 で、張又中が座長を務めました。"],
    ["Join CORE Lab","加入 CORE Lab","参加案内"],
    ["Join our research team","和我們一起做研究","研究室への参加を希望する方へ"],
    ["Graduate and undergraduate students can work on electrocatalysis, energy materials or operando X-ray absorption spectroscopy.","歡迎研究生與大學生參與電催化、能源材料或操作中 X 光吸收光譜研究。","電極触媒、エネルギー材料、オペランド X 線吸収分光に関心のある大学院生・学部生を歓迎します。"],
    ["First- and second-year undergraduates are welcome to start early.","也歡迎大一、大二同學提早參與研究。","学部 1・2 年生からの参加も歓迎します。"],
    ["Please include a short CV, academic transcript, and a brief description of your research interests.","來信請附簡歷、成績單，並簡述感興趣的研究方向。","簡単な履歴書、成績証明書と興味のある研究テーマを添えてご連絡ください。"],
    ["Email Prof. Chang","寫信給張老師","張先生にメールする"],
    ["Contact details →","聯絡資訊 →","連絡先 →"],
    ["Our approach","研究方法","研究手法"],
    ["Research directions","研究方向","研究内容"],
    ["We design new catalysts, follow their atomic structure during reactions and test them in energy conversion systems.","我們設計新型催化劑，追蹤反應過程中的原子結構，並在能源轉換系統中測試其性能。","触媒を設計し、反応時の原子構造を追跡して、エネルギー変換システムで性能を評価します。"],
    ["Explore the operando cell ↓","認識操作中量測池 ↓","オペランド測定セルを見る ↓"],
    ["How does the arrangement of atoms change the way a catalyst works?","原子的排列如何影響催化作用？","原子の並び方は触媒の働きにどう影響するのでしょうか。"],
    ["We synthesize single-atom, core–shell and high-entropy materials to study how the local environment around an active site affects its reactivity.","我們合成單原子、核殼與高熵材料，探討活性位點周圍的局部環境如何影響反應性。","単原子、コアシェル、高エントロピー材料を合成し、活性点の周囲の環境が反応性に及ぼす影響を調べます。"],
    ["What happens to a catalyst while it is working?","反應進行時，催化劑如何變化？","反応中の触媒には何が起こるのでしょうか。"],
    ["We use synchrotron X-ray absorption spectroscopy to follow changes in electronic states (XANES) and the arrangement of neighboring atoms (EXAFS) during a reaction.","我們使用同步輻射 X 光吸收光譜，追蹤反應中電子態（XANES）及鄰近原子排列（EXAFS）的變化。","放射光 X 線吸収分光で反応中の電子状態（XANES）と近接原子の配列（EXAFS）の変化を追跡します。"],
    ["How can we turn electricity into fuels and chemicals or store it for later use?","如何用電力製造燃料與化學品，或將能量儲存起來？","電力を燃料や化学品に変換し、エネルギーを蓄えるにはどうすればよいでしょうか。"],
    ["We test catalysts for hydrogen and oxygen evolution, carbon dioxide reduction and urea synthesis. We also study electrode materials for redox flow batteries.","我們測試用於析氫、析氧、二氧化碳還原與尿素合成的催化劑，也研究液流電池的電極材料。","水素発生、酸素発生、二酸化炭素還元、尿素合成の触媒を評価し、レドックスフロー電池の電極材料も研究します。"],
    ["Related papers","相關論文","関連論文"],
    ["Materials design →","材料設計 →","材料設計 →"],
    ["Operando spectroscopy →","操作中光譜 →","オペランド分光 →"],
    ["Hydrogen evolution →","析氫反應 →","水素発生 →"],
    ["Oxygen evolution →","析氧反應 →","酸素発生 →"],
    ["CO₂ reduction →","CO₂ 還原 →","CO₂ 還元 →"],
    ["Urea synthesis →","尿素合成 →","尿素合成 →"],
    ["Flow batteries →","液流電池 →","フロー電池 →"],
    ["Interactive guide","互動導覽","測定ガイド"],
    ["Inside an operando cell","操作中量測池如何運作","オペランド測定セルの仕組み"],
    ["Transmission XAS · Conceptual diagram, not to scale","穿透式 XAS · 原理示意圖，未按比例繪製","透過法 XAS ・ 模式図（縮尺は実物と異なります）"],
    ["1 · Sample","1 · 樣品","1 · 試料"],["2 · Beam","2 · 光束","2 · 入射光"],["3 · Signal","3 · 訊號","3 · 信号"],
    ["Follow a working catalyst","觀察反應中的催化劑","反応中の触媒を観察する"],
    ["The catalyst sits on an electrode in contact with an electrolyte. We control the electrode potential and measure the current while the reaction proceeds.","催化劑位於與電解液接觸的電極上。我們在反應過程中控制電極電位，同時測量電流。","触媒を電解液に接する電極上に配置し、反応中の電極電位を制御しながら電流を測定します。"],
    ["Scan the X-ray energy","掃描 X 光能量","X 線のエネルギーを走査する"],
    ["We vary the X-ray energy across the absorption edge of the element of interest. The beam passes through the cell and interacts with the sample.","讓 X 光穿過量測池與樣品作用，並在目標元素的吸收邊附近改變光子能量。","測定セルに X 線を通し、目的元素の吸収端をまたぐ範囲でエネルギーを変えます。"],
    ["Read the absorption spectrum","解讀吸收光譜","吸収スペクトルを読み取る"],
    ["Comparing incident and transmitted intensities reveals how absorption varies with energy. The spectrum provides clues about electronic states and neighboring atoms.","比較入射與穿透光的強度，得到吸收隨能量的變化。光譜可反映電子態及鄰近原子的資訊。","入射光と透過光の強度を比較し、吸収のエネルギー依存性を求めます。スペクトルから電子状態や近接原子の情報を読み取ります。"],
    ["Read our urea study ↗","閱讀尿素研究論文 ↗","尿素合成の論文を読む ↗"],
    ["Compare four techniques →","比較四種光譜技術 →","4 つの分光法を比較する →"],
    ["Partnerships","合作與交流","連携と交流"],
    ["Research collaborators","合作學者","共同研究者"],
    ["Browse our research collaborators by institution.","依機構瀏覽合作研究人員。","所属機関別に共同研究者を閲覧できます。"],
    ["Find a researcher ↓","查找學者 ↓","研究者を探す ↓"],
    ["Taiwan × Japan ↓","臺日交流 ↓","日台交流 ↓"],
    ["Kyushu University × Feng Chia University","九州大學 × 逢甲大學","九州大学 × 逢甲大学"],
    ["Yu-Chung Chang gave an invited talk on functional materials for energy applications at the international interdisciplinary workshop.","張又中老師受邀在國際跨領域工作坊分享能源應用中的功能材料研究。","国際学際ワークショップで、張又中がエネルギー応用に向けた機能性材料について招待講演を行いました。"],
    ["Workshop report →","工作坊紀錄 →","ワークショップの記録 →"],
    ["Materials Research Meeting in Yokohama","橫濱材料研究會議","横浜での Materials Research Meeting"],
    ["The presentation at Pacifico Yokohama examined iron-modified platinum nanocatalysts for hydrogen evolution in alkaline media.","在橫濱國際平和會議場發表鐵修飾鉑奈米催化劑於鹼性介質中析氫的研究。","パシフィコ横浜で、アルカリ性条件下の水素発生に用いる鉄修飾白金ナノ触媒について発表しました。"],
    ["Conference report →","研討會紀錄 →","学会の記録 →"],
    ["Discuss a collaboration →","洽談研究合作 →","共同研究のご相談 →"],
    ["Directory","合作名錄","研究者一覧"],["Find a researcher","查找學者","研究者を探す"],
    ["Select an institution type, then a name to open the researcher’s profile.","選擇機構類型，再點選姓名開啟學者個人頁面。","所属機関の種類を選び、氏名を押すと研究者のプロフィールが開きます。"],
    ["Education","學歷","学歴"],["Honors & awards","榮譽與獎項","受賞歴"],["Email","電子郵件","メールアドレス"],
    ["Academic appointments","學術經歷","職歴"],["Publications →","論文列表 →","論文一覧 →"],
    ["Assistant Professor","助理教授","助理教授"],["Postdoctoral Researcher","博士後研究員","博士研究員"],
    ["Assistant Professor, Department of Materials Science and Engineering, Feng Chia University","逢甲大學材料科學與工程學系 助理教授","逢甲大学 材料科学・工学科 助理教授"],
    ["PhD, Department of Materials Science and Engineering,","材料科學與工程系 博士","材料科学・工学専攻 博士"],
    ["National Taiwan University of Science and Technology (Feb. 2013 – Jan. 2020)","國立臺灣科技大學（2013 年 2 月至 2020 年 1 月）","国立台湾科技大学（2013年2月～2020年1月）"],
    ["China Technical Consultants, Inc. (CTCI) Foundation Fellowship (2017)","中技社獎學金（2017）","CTCI 財団奨学金（2017年）"],
    ["Department of Materials Science and Engineering, Feng Chia University","逢甲大學材料科學與工程學系","逢甲大学 材料科学・工学科"],
    ["Department of Applied Chemistry, National Yang Ming Chiao Tung University","國立陽明交通大學應用化學系","国立陽明交通大学 応用化学科"],
    ["X-ray Absorption Group, National Synchrotron Radiation Research Center","國家同步輻射研究中心 X 光吸收組","国家放射光研究センター X 線吸収グループ"],
    ["Feb. 2026 – present","2026 年 2 月至今","2026年2月～現在"],
    ["Mar. 2023 – Jan. 2026","2023 年 3 月至 2026 年 1 月","2023年3月～2026年1月"],
    ["Mar. 2020 – Feb. 2023","2020 年 3 月至 2023 年 2 月","2020年3月～2023年2月"],
    ["People","團隊","研究室の人々"],["Lab members","研究成員","研究室メンバー"],
    ["Meet our graduate and undergraduate researchers and explore their projects.","認識實驗室的碩士生、大學生與研究主題。","大学院生と学部生の研究テーマを紹介します。"],
    ["Master’s students","碩士生","修士課程"],["Undergraduate students","大學部專題生","学部生"],
    ["Name","姓名","氏名"],["Research Area","研究領域","研究分野"],["Joined","加入年份","参加年"],
    ["Redox flow batteries","液流電池","レドックスフロー電池"],["Seawater splitting","海水電解","海水電解"],["Water splitting","水分解","水分解"],
    ["Interested in joining CORE Lab? →","如何加入 CORE Lab？ →","CORE Lab への参加方法 →"],
    ["Get in touch","聯繫方式","ご連絡"],["Location","位置","所在地"],
    ["We welcome students and collaborators interested in energy catalysis, electrochemistry, and operando X-ray absorption spectroscopy.","歡迎對能源催化、電化學及操作中 X 光吸收光譜有興趣的學生與研究夥伴來信。","エネルギー触媒、電気化学、オペランド X 線吸収分光に関心のある学生や研究者の皆様からのご連絡をお待ちしています。"],
    ["No. 100, Wenhua Rd., Xitun Dist., Taichung 407102, Taiwan","407102 臺中市西屯區文華路 100 號","台湾 407102 台中市西屯区文華路100号"],
    ["Dr. Yu-Chung Chang (張又中) Assistant Professor","張又中 助理教授","張又中 助理教授"],
    ["Write to Prof. Chang","寫信給張老師","張先生へのメール"],
    ["This opens a draft in your email app. Review it and send it there, or use the email address on this page.","填妥後將開啟郵件草稿，請在郵件程式中確認並寄出，或直接使用本頁的電子郵件地址。","メールアプリで下書きが開きます。内容を確認して送信するか、このページのアドレス宛てに直接ご連絡ください。"],
    ["Message","訊息","お問い合わせ内容"],["Open email draft →","開啟郵件草稿 →","メールの下書きを開く →"],
    ["Previous slide","上一張","前へ"],["Next slide","下一張","次へ"],
    ["Open menu","開啟選單","メニューを開く"],["Close menu","關閉選單","メニューを閉じる"],
    ["View chart data","查看圖表資料","グラフのデータを見る"],
    ["Scroll sideways to see all research areas.","左右滑動以查看所有研究領域。","横にスクロールするとすべての研究分野を表示できます。"],
    ["Publication flows by year and research area","依年份與研究領域分類的論文流向","年・研究分野別の論文の流れ"],
    ["Hide or show research areas","隱藏或顯示研究領域","研究分野の表示切替"],
    ["Publication flow data by year and area","依年份與領域的論文流向資料","年・分野別の論文データ"],
    ["Research output","研究成果","研究成果"],["Find a paper ↓","搜尋論文 ↓","論文を探す ↓"],
    ["Find a paper","搜尋論文","論文を探す"],["Search publications","關鍵字","キーワード"],
    ["Research area","研究領域","研究分野"],["Publication year","出版年","出版年"],
    ["All research areas","全部研究領域","すべての研究分野"],["All years","全部年份","すべての年"],
    ["Clear filters","清除篩選","条件をクリア"],["Member Login","成員登入","メンバーログイン"],
    ["How do catalysts change while they work?","How do catalysts change while they work?","反応中、触媒はどう変化するのか？"],
    ["We design catalysts, track their atomic structure with X-rays during a reaction, and test how those changes affect energy conversion.","We design catalysts, track their atomic structure with X-rays during a reaction, and test how those changes affect energy conversion.","触媒を設計し、反応中の原子構造をX線で追跡して、その変化がエネルギー変換にどう影響するかを調べます。"],
    ["Feng Chia University · Materials Science and Engineering","Feng Chia University · Materials Science and Engineering","逢甲大学・材料科学・工学科"],
    ["Interactive research model","Interactive research model","研究を体験する3Dモデル"],
    ["Inside an operando cell","Inside an operando cell","オペランド測定セルのしくみ"],
    ["Drag to rotate. Arrow keys also rotate the model.","Drag to rotate. Arrow keys also rotate the model.","ドラッグまたは矢印キーでモデルを回転できます。"],
    ["Electrode","Electrode","電極"],
    ["X-ray path","X-ray path","X線の経路"],
    ["Detector","Detector","検出器"],
    ["Reset view","Reset view","表示をリセット"],
    ["The catalyst sits on the working electrode, in contact with the electrolyte.","The catalyst sits on the working electrode, in contact with the electrolyte.","触媒は作用電極上にあり、電解液と接しています。"],
    ["X-rays pass through the region containing the catalyst while the reaction proceeds.","X-rays pass through the region containing the catalyst while the reaction proceeds.","反応を進めながら、触媒のある領域にX線を通します。"],
    ["A transmission detector records the X-rays that pass through. Comparing them with the incoming beam reveals absorption.","A transmission detector records the X-rays that pass through. Comparing them with the incoming beam reveals absorption.","透過したX線を検出器で測定し、入射X線と比較して吸収を求めます。"],
    ["Conceptual schematic, not to scale. No experimental data are shown.","Conceptual schematic, not to scale. No experimental data are shown.","実験データではなく、原理を示す模式図です。寸法は実際の比率とは異なります。"],
    ["Open the interactive spectroscopy lessons","Open the interactive spectroscopy lessons","分光法のインタラクティブ教材を開く"],
    ["Change the atoms around an active site and test how its reactivity changes.","Change the atoms around an active site and test how its reactivity changes.","活性点の周囲の原子を変え、反応性がどう変わるかを調べます。"],
    ["Use X-ray absorption to track electronic states and neighboring atoms during a reaction.","Use X-ray absorption to track electronic states and neighboring atoms during a reaction.","反応中の電子状態と近接原子をX線吸収で追跡します。"],
    ["Test catalysts for making fuels and chemicals, and materials for storing energy.","Test catalysts for making fuels and chemicals, and materials for storing energy.","燃料や化学品を合成する触媒と、エネルギーを貯蔵する材料を評価します。"],
    ["A paper can appear in more than one research area.","同一篇論文可歸入多個研究領域。","同じ論文が複数の研究分野に分類される場合があります。"],
    ["PI, principal investigator","PI, principal investigator","PI、研究代表者"],
    ["CORE Lab Members","CORE Lab Members","CORE Lab メンバー"],
    ["Sign in with your approved Google account to access laboratory scheduling, announcements, and internal resources.","Sign in with your approved Google account to access laboratory scheduling, announcements, and internal resources.","承認済みのGoogleアカウントでログインすると、研究室の日程、お知らせ、内部資料を利用できます。"],
    ["Sign in with Google","Sign in with Google","Googleでログイン"],
    ["Checking sign-in status...","Checking sign-in status...","ログイン状態を確認しています…"],
    ["Approved members only","Approved members only","承認済みメンバーのみ"],
    ["The laboratory administrator approves access to private resources.","The laboratory administrator approves access to private resources.","非公開資料へのアクセスは研究室の管理者が承認します。"],
    ["Interested in joining the group?","Interested in joining the group?","研究室への参加をご希望ですか？"],
    ["See how to apply →","See how to apply →","応募方法を見る →"],
    ["Invited talk at National Chung Hsing University.","Invited talk at National Chung Hsing University.","国立中興大学で招待講演を行いました。"],
    ["Oral talk at MSU at Naawan, Philippines.","Oral talk at MSU at Naawan, Philippines.","フィリピンのミンダナオ州立大学ナアワン校で口頭発表を行いました。"],
    ["Oral talk at CMU, Thailand.","Oral talk at CMU, Thailand.","タイのチェンマイ大学で口頭発表を行いました。"],
    ["Joint Seminar with Prof. Chun-Hong Kuo","Joint Seminar with Prof. Chun-Hong Kuo","Chun-Hong Kuo 教授との合同セミナー"],
    ["The 2024 International Conference on Green Electrochemical Technologies and the 2024 Annual Meeting of Electrochemical Society of Taiwan (Invited Talk)","The 2024 International Conference on Green Electrochemical Technologies and the 2024 Annual Meeting of Electrochemical Society of Taiwan (Invited Talk)","2024年グリーン電気化学技術国際会議・台湾電気化学会年次大会（招待講演）"],
    ["Learning resources","學習資源","学習資料"],
    ["Explore interactive lessons, take a quiz, or draw a presentation slot.","選擇課程或工具，查看互動教材、參加小考或抽選報告順序。","インタラクティブ教材、小テスト、発表順の抽選を利用できます。"],
    ["Measurement steps","量測步驟","測定手順"],
    ["Schematic of an X-ray beam crossing a reacting sample and reaching a detector","X 光束穿過反應中的樣品後到達偵測器的示意圖","反応中の試料を透過した X 線が検出器に届く様子を示す模式図"],
    ["Lab activities","實驗室動態","研究室の活動"],["News categories","消息分類","お知らせの種類"],
    ["Research highlights","研究亮點","研究成果"],["Awards","獲獎紀錄","受賞"],["Invited talks","受邀演講","招待講演"],
    ["Kyushu University × Feng Chia University International Interdisciplinary Workshop 2026 (Invited Talk)","九州大學 × 逢甲大學 2026 國際跨領域工作坊（受邀演講）","九州大学 × 逢甲大学 2026 国際学際ワークショップ（招待講演）"],
    ["Invited talk on functional materials for energy applications, synthesis, spectroscopy, and interface engineering.","受邀分享能源應用功能材料的合成、光譜分析及界面工程。","エネルギー分野における機能性材料の合成、分光分析、界面工学について講演しました。"],
    ["Materials Research Meeting 2025 (MRM 2025) (Oral Talk)","材料研究會議 MRM 2025（口頭發表）","Materials Research Meeting 2025（口頭発表）"],
    ["Oral presentation at Pacifico Yokohama, Japan: Sub-nanocluster Fe Decorated Pt Nano-catalysts Synthesized at Low Temperature for Boosted H₂ Evolution in Alkaline Media.","於日本橫濱國際平和會議場發表研究，探討如何以低溫合成鐵團簇修飾的鉑奈米催化劑，提升鹼性環境中的析氫效率。","パシフィコ横浜で、鉄クラスターで修飾した白金ナノ触媒の低温合成と、アルカリ性溶液中での水素発生の促進について発表しました。"],
    ["Yu-Chung Chang’s research record","張又中老師的研究成果","張又中の研究業績"],
    ["Journal Articles","期刊論文","学術誌論文"],["Total Citations","總引用次數","総被引用数"],
    ["Publication flows by year and area (2017–2026)","各年度論文的研究領域分布（2017–2026）","発表年と研究分野の関係（2017–2026）"],
    ["Annual publications by area (2017–2026)","各領域年度論文數（2017–2026）","分野別の年間論文数（2017–2026）"],
    ["Source: Google Scholar. Figures last updated on this site: 7 September 2026. These figures include work published before joining Feng Chia University.","資料來自 Google Scholar，包含到逢甲大學任職前發表的成果。","本サイトの数値更新日：2026年9月7日。Google Scholar のデータに基づき、逢甲大学着任前の業績も含みます。"],
    ["Title, author, journal, or DOI","標題、作者、期刊或 DOI","題名、著者、学術誌名、DOI"],
    ["First / Co-First Author","第一／共同第一作者","筆頭・共同筆頭著者"],["Corresponding Author","通訊作者","責任著者"],
    ["Footer","頁尾","フッター"],["Visitor statistics","瀏覽統計","アクセス統計"],
    ["Total visitors","訪客人數","訪問者数"],["Total views","總瀏覽次數","総閲覧数"],["Page views","本頁瀏覽次數","ページ閲覧数"]
  ].map(row => [row[0], row]));
  const languages = ["en","zh-Hant","ja"];
  const select = document.querySelector("#language-choice");
  const params = new URLSearchParams(location.search);
  let stored;
  try { stored = localStorage.getItem("core.locale"); } catch {}
  const languageParam = params.get("lang");
  const availableLanguages = ["en","ja"];
  const requested = availableLanguages.includes(languageParam) ? languageParam :
    languageParam ? "en" : availableLanguages.includes(stored) ? stored : "en";
  if (languageParam && requested === languageParam) {
    try { localStorage.setItem("core.locale", requested); } catch {}
  }
  let locale = Math.max(0, languages.indexOf(requested));
  const updates = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement.closest("script,style,svg,#story,.brand,.credit,.lang-select,.course-panel,.member-portal-content")) continue;
    const key = node.data.trim();
    if (phrases.has(key)) {
      const original = node.data;
      updates.push(() => { node.data = original.replace(key, phrases.get(key)[locale].replaceAll("張又中", "Yu-Chung Chang")); });
    }
  }
  for (const attribute of ["aria-label", "placeholder", "alt"]) {
    for (const element of document.querySelectorAll(`[${attribute}]`)) {
      const label = element.getAttribute(attribute);
      if (phrases.has(label) && !element.matches(".nav-toggle")) {
        updates.push(() => element.setAttribute(attribute, phrases.get(label)[locale].replaceAll("張又中", "Yu-Chung Chang")));
      }
    }
  }

  const slides = [
    {
      title:[
        ["Seeing catalysts at work","with operando X-ray spectroscopy"],
        ["以 X 光光譜追蹤","反應中的催化劑。"],
        ["オペランド X 線分光で","触媒の働きを捉える。"]
      ],
      tag:["Catalysis & Operando Research for Energy","催化與能源材料研究","触媒とエネルギー材料の研究"],
      detail:["Feng Chia University · Materials Science and Engineering","逢甲大學 · 材料科學與工程學系","逢甲大学 ・ 材料科学・工学科"],
      links:[["#focus-title","Explore research","探索研究","研究内容を見る"],["join.html","Join the lab","加入實驗室","参加案内"]],
      credit:["AI-generated illustration · Operando cell","AI 示意圖 · 操作中量測池","AI イメージ図 ・ オペランド測定セル"]
    },
    {
      title:[["Designing catalysts","one atomic site at a time"],["從原子尺度出發，","設計新型催化劑。"],["原子レベルから考える","触媒設計。"]],
      tag:["Materials design","材料設計","材料設計"],
      detail:["Single atoms · Core–shell structures · High-entropy materials","單原子 · 核殼結構 · 高熵材料","単原子 ・ コアシェル構造 ・ 高エントロピー材料"],
      links:[["#catalyst-design","Catalyst design","催化劑設計","触媒設計"],["publications.html?area=Materials%20Design#filters","Related papers","相關論文","関連論文"]],
      credit:["Illustration · Catalyst structure","示意圖 · 催化劑結構","模式図 ・ 触媒構造"]
    },
    {
      title:[["Research exchange","between Taiwan and Japan"],["從臺灣到日本，","以研究展開對話。"],["研究を通してつながる","台湾と日本。"]],
      tag:["Academic exchange","學術交流","学術交流"],
      detail:["Kyushu University × Feng Chia University","九州大學 × 逢甲大學","九州大学 × 逢甲大学"],
      links:[["news.html#kyushu-2026","View exchanges","查看交流紀錄","交流の記録"],["contact.html","Contact us","聯絡我們","お問い合わせ"]],
      credit:["Workshop · June 2026","跨領域工作坊 · 2026 年 6 月","ワークショップ ・ 2026年6月"]
    }
  ];
  let slide = 0;
  const cover = document.querySelector(".cover");
  function updateCover() {
    if (!cover) return;
    const item = slides[slide];
    cover.dataset.story = slide;
    cover.querySelector("h1").replaceChildren(item.title[locale][0],document.createElement("br"),(locale === 0 ? " " : "") + item.title[locale][1]);
    cover.querySelector(".kicker").textContent = item.tag[locale];
    cover.querySelector(".affiliation").textContent = item.detail[locale];
    const credit = cover.querySelector(".credit");
    credit.textContent = item.credit[locale];
    credit.hidden = false;
    cover.querySelector(".counter").textContent = "0" + (slide+1);
    cover.style.setProperty("--offset", slide*100+"%");
    cover.querySelectorAll(".cover-links a").forEach((link,index) => {
      link.href = item.links[index][0];
      link.firstChild.data = item.links[index][locale+1]+" ";
    });
  }
  if (cover) {
    cover.querySelector(".story-controls").hidden = false;
    cover.querySelectorAll("[data-step]").forEach(button => button.addEventListener("click", () => {
      slide = (slide + Number(button.dataset.step) + slides.length) % slides.length;
      updateCover();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        cover.querySelector("#story").animate([{opacity:.4,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{duration:300});
      }
    }));
  }
  const toggle = document.querySelector(".nav-toggle");
  function updateToggle() {
    const key = toggle.getAttribute("aria-expanded")==="true" ? "Close menu" : "Open menu";
    toggle.setAttribute("aria-label", phrases.get(key)[locale]);
  }
  new MutationObserver(updateToggle).observe(toggle,{attributes:true,attributeFilter:["aria-expanded"]});
  function render() {
    document.documentElement.lang = languages[locale];
    select.value = languages[locale];
    for (const node of document.querySelectorAll("[data-interface-language]")) node.lang = languages[locale];
    updates.forEach(update => update());
    updateToggle();
    updateCover();
  }
  render();
  select.parentElement.hidden = false;
  select.addEventListener("change", () => {
    if (!availableLanguages.includes(select.value)) return;
    locale = languages.indexOf(select.value);
    try { localStorage.setItem("core.locale", select.value); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("lang",select.value);
    if (url.protocol !== "file:") history.replaceState(history.state,"",url);
    render();
  });
  const guide = document.querySelector(".guide");
  if (guide) {
    const controls = guide.querySelector(".guide-buttons");
    const buttons = controls.querySelectorAll("button");
    function showStep(index) {
      guide.dataset.stage = index+1;
      buttons.forEach((button,i) => button.setAttribute("aria-pressed",String(index===i)));
      guide.querySelectorAll("article").forEach((article,i) => { article.hidden = i!==index; });
    }
    buttons.forEach((button,i) => button.addEventListener("click",()=>showStep(i)));
    showStep(0);
    controls.hidden = false;
  }
})();
