/* Species-specific educational cases. Sources are references, not field survival models. */
window.MG_QUIZ_SOURCES = {
  "afoco-nursery": {
    "label": "AFoCO · Hướng dẫn kỹ thuật vườn ươm",
    "url": "https://media.afocosec.org/2020/07/AFoCO-1.-Nursery-guideline-VN.pdf",
    "note": "Bần: PDF tr. 7–8; Trang: PDF tr. 16–18. Hướng dẫn dự án Thái Bình; áp dụng theo bối cảnh."
  },
  "afoco-planting": {
    "label": "AFoCO · Hướng dẫn trồng mới và trồng bổ sung",
    "url": "https://media.afocosec.org/2020/07/AFoCO-3.-Plantation-guideline-EN.pdf",
    "note": "Bần: PDF tr. 10, vận chuyển bầu; Trang: PDF tr. 15–18, lập địa và kỹ thuật trồng."
  },
  "nparks-ban": {
    "label": "NParks · Sonneratia caseolaris",
    "url": "https://www.nparks.gov.sg/florafaunaweb/flora/3/3/3343",
    "note": "Mục Roots, Fruit, Cultivation. Hạn chế giẫm rễ là lựa chọn bảo vệ suy luận từ đặc điểm rễ, không phải kết quả thử nghiệm tỷ lệ sống."
  },
  "nparks-su": {
    "label": "NParks · Aegiceras corniculatum",
    "url": "https://www.nparks.gov.sg/florafaunaweb/flora/5/4/5436",
    "note": "Mục Fruit: quả cong dạng sừng, khác quả thịt nhiều hạt của Bần chua."
  },
  "tcvn8761": {
    "label": "TCVN 8761-3:2020 · Phụ lục A, Bảng 2",
    "url": "https://phapcheonline.vn/wp-content/uploads/2021/08/tieu-chuan-quoc-gia-tcvn-8761-3-2020-khao-nghiem-gia-tri-canh-tac-va-gia-tri-su-dung-cay-ngap-man.pdf#page=8",
    "note": "Sú: điều kiện lập địa tham khảo. Khoảng 10–25‰ không phải ngưỡng chết; bùn chặt/sét chặt là nội dung của bảng này, không khẳng định mọi nền khác đều không thể trồng."
  },
  "qd1205": {
    "label": "Hướng dẫn kỹ thuật kèm Quyết định 1205/QĐ-BNN-TCLN (2016)",
    "url": "https://muavutrongrung.ifee.edu.vn/admin/tieuchuan/view/31",
    "note": "Bản PDF gốc được cung cấp qua hệ thống Mùa vụ trồng rừng; phần Sú, tr. in 8–10. Dùng để dẫn nội dung kỹ thuật; không kết luận hiệu lực pháp lý hiện tại."
  },
  "game-method": {
    "label": "Phương pháp của tình huống minh họa",
    "note": "Số liệu 36/40 là giả định để học cách tính và giới hạn suy rộng; điểm 0–100 là quy tắc game, chưa hiệu chuẩn bằng quan trắc thực địa."
  }
};
window.MG_SPECIES_QUIZ = {
  "ban": {
    "id": "ban",
    "name": "Bần chua",
    "latin": "Sonneratia caseolaris",
    "icon": "🌳",
    "summary": "Khám phá hạt trong quả, cách chuẩn bị cây giống và bảo vệ bộ rễ của Bần chua.",
    "roundLabels": [
      "Trong quả có gì?",
      "Tách hạt nhẹ tay",
      "Gieo đúng lúc",
      "Giữ nguyên bầu",
      "Bảo vệ rễ thở"
    ],
    "events": [
      {
        "id": "ban-fruit-seeds",
        "day": 1,
        "icon": "🔍",
        "correct": 1,
        "deltaBad": -18,
        "sources": [
          "afoco-nursery",
          "nparks-ban"
        ],
        "vi": {
          "tag": "Nhận diện Bần chua",
          "title": "Bên trong quả có gì?",
          "desc": "Bổ một quả Bần chua chín, bạn thấy nhiều phần nhỏ nằm trong thịt quả. Chúng là gì?",
          "answers": [
            "Những trụ mầm dài đã sẵn sàng cắm xuống bùn.",
            "Những hạt nhỏ có thể dùng để tạo cây giống.",
            "Những rễ non giúp quả hút nước từ cây mẹ."
          ],
          "explain": "Bần chua có nhiều hạt nhỏ nằm trong thịt quả, khác với trụ mầm dài thường thấy ở Trang."
        },
        "en": {
          "tag": "Meet Sonneratia",
          "title": "What is inside the fruit?",
          "desc": "You open a ripe Sonneratia caseolaris fruit and find many small structures in the pulp. What are they?",
          "answers": [
            "Long propagules ready to be inserted into mud.",
            "Small seeds that can be used to raise seedlings.",
            "Young roots supplying water from the parent tree."
          ],
          "explain": "Sonneratia caseolaris has numerous small seeds within its fruit pulp, unlike the long propagules commonly seen in Kandelia."
        }
      },
      {
        "id": "ban-seed-extraction",
        "day": 7,
        "icon": "👐",
        "correct": 0,
        "deltaBad": -18,
        "sources": [
          "afoco-nursery"
        ],
        "vi": {
          "tag": "Chuẩn bị hạt giống",
          "title": "Lấy hạt mà không làm hỏng hạt",
          "desc": "Vườn ươm nhận được quả Bần chua đã chín mềm. Cách tách lấy hạt nào phù hợp?",
          "answers": [
            "Bóp nhẹ thịt quả trong nước rồi đãi lấy hạt.",
            "Giã mạnh cả quả cho thịt quả và hạt vụn đều.",
            "Sấy khô cả quả trước rồi nghiền để lấy hạt."
          ],
          "explain": "Hướng dẫn vườn ươm tách hạt Bần chua từ thịt quả chín bằng thao tác nhẹ trong nước, hạn chế làm hư hạt."
        },
        "en": {
          "tag": "Preparing seeds",
          "title": "Separate the seeds gently",
          "desc": "The nursery receives ripe, soft Sonneratia fruit. How should the seeds be separated?",
          "answers": [
            "Gently soften the pulp in water and separate the seeds.",
            "Pound the entire fruit until both pulp and seeds break up.",
            "Dry the whole fruit with heat, then grind it to extract seeds."
          ],
          "explain": "The nursery guidance uses gentle handling in water to separate seeds from ripe Sonneratia pulp while limiting seed damage."
        }
      },
      {
        "id": "ban-sowing-plan",
        "day": 14,
        "icon": "🌱",
        "correct": 2,
        "deltaBad": -18,
        "sources": [
          "afoco-nursery"
        ],
        "vi": {
          "tag": "Lập kế hoạch gieo ươm",
          "title": "Hạt đã tách: chờ hay gieo?",
          "desc": "Nhóm vừa tách xong một mẻ hạt Bần chua. Kế hoạch nào phù hợp hơn?",
          "answers": [
            "Phơi thật khô ngoài nắng để cất lâu như hạt ngũ cốc.",
            "Để trong bao khô vài tuần rồi mới chuẩn bị luống gieo.",
            "Sắp xếp xử lý và gieo sớm theo quy trình vườn ươm."
          ],
          "explain": "Hạt Bần chua sau tách cần được xử lý và gieo sớm; không áp dụng cách phơi khô, cất lâu như nhiều loại hạt khác."
        },
        "en": {
          "tag": "Planning nursery work",
          "title": "Seeds extracted: wait or sow?",
          "desc": "Your team has just extracted a batch of Sonneratia seeds. Which plan is more appropriate?",
          "answers": [
            "Sun-dry them thoroughly for storage like cereal grains.",
            "Keep them in a dry sack for several weeks before preparing beds.",
            "Arrange prompt treatment and sowing under the nursery protocol."
          ],
          "explain": "Extracted Sonneratia seeds should be treated and sown promptly; prolonged dry storage used for many other seeds is unsuitable here."
        }
      },
      {
        "id": "ban-rootball-transport",
        "day": 21,
        "icon": "🧺",
        "correct": 0,
        "deltaBad": -18,
        "sources": [
          "afoco-planting"
        ],
        "vi": {
          "tag": "Đưa cây giống ra bãi",
          "title": "Chuyến đi của cây Bần chua",
          "desc": "Bạn chuyển cây Bần chua có bầu từ vườn ươm ra nơi trồng. Cần ưu tiên điều gì?",
          "answers": [
            "Đỡ bầu chắc chắn, tránh làm vỡ bầu và tổn thương rễ.",
            "Rũ bớt đất khỏi bầu để mỗi chuyến chở được nhiều cây.",
            "Cầm ngọn cây nhấc lên để bầu không chạm vào dụng cụ."
          ],
          "explain": "Hướng dẫn trồng Bần chua yêu cầu vận chuyển cẩn thận để giữ nguyên bầu và hạn chế hư hại bộ rễ."
        },
        "en": {
          "tag": "Moving seedlings to the site",
          "title": "A safe journey for the seedling",
          "desc": "You move potted Sonneratia seedlings from the nursery to the planting site. What deserves priority?",
          "answers": [
            "Support each root ball and avoid breaking it or damaging roots.",
            "Shake soil out of the pots to carry more plants per trip.",
            "Lift plants by their tops so pots do not touch the carrier."
          ],
          "explain": "Sonneratia planting guidance calls for careful transport to keep root balls intact and limit root damage."
        }
      },
      {
        "id": "ban-breathing-roots",
        "day": 30,
        "icon": "👣",
        "correct": 1,
        "deltaBad": -18,
        "sources": [
          "nparks-ban",
          "afoco-nursery"
        ],
        "vi": {
          "tag": "Quan sát rừng Bần đã phát triển",
          "title": "Đừng giẫm lên những chiếc rễ!",
          "desc": "Ở một khu Bần chua đã phát triển, nhiều rễ mọc nhô khỏi bùn. Khi dẫn nhóm đi quan sát, bạn chọn cách nào?",
          "answers": [
            "Cắt bớt những rễ nhô lên để lối đi bằng phẳng hơn.",
            "Chọn lối quan sát hạn chế giẫm lên và làm hỏng rễ.",
            "Vùi kín những rễ nhô lên để trông giống cây trên cạn."
          ],
          "explain": "Bần chua có rễ thở nhô lên mặt bùn; từ đặc điểm này, trò chơi chọn cách quan sát ít gây tổn thương rễ, không coi đó là bảo đảm cây sống."
        },
        "en": {
          "tag": "Observing an established stand",
          "title": "Watch where you step!",
          "desc": "In an established Sonneratia stand, many roots project above the mud. How should you guide a visiting group?",
          "answers": [
            "Cut projecting roots to make the path more level.",
            "Choose a viewing route that limits trampling and root damage.",
            "Bury exposed roots so the trees resemble terrestrial plants."
          ],
          "explain": "Sonneratia has breathing roots above the mud; this anatomy informs the game's low-impact viewing choice, without guaranteeing survival."
        }
      }
    ],
    "tiebreak": {
      "id": "ban-tiebreak-nursery-field",
      "day": 30,
      "icon": "📋",
      "correct": 2,
      "deltaBad": -18,
      "sources": [
        "afoco-nursery",
        "afoco-planting"
      ],
      "vi": {
        "tag": "Câu phụ Bần chua",
        "title": "Nảy mầm tốt là đủ chưa?",
        "desc": "Một mẻ hạt Bần chua nảy mầm tốt trong vườn ươm. Có thể kết luận gì về cây sau khi đem trồng ngoài bãi?",
        "answers": [
          "Có thể dùng ngay tỷ lệ nảy mầm làm tỷ lệ sống ngoài bãi.",
          "Có thể bỏ khảo sát nơi trồng vì giống đã đạt chất lượng.",
          "Vẫn cần đánh giá nơi trồng và theo dõi cây sau khi trồng."
        ],
        "explain": "Kết quả gieo ươm và kết quả ngoài bãi là hai giai đoạn khác nhau; cây giống tốt không thay thế việc chọn lập địa và theo dõi sau trồng."
      },
      "en": {
        "tag": "Sonneratia tiebreak",
        "title": "Good germination: job done?",
        "desc": "A Sonneratia seed batch germinates well in the nursery. What can you conclude about subsequent field planting?",
        "answers": [
          "The germination rate can directly represent field survival.",
          "A planting-site assessment is unnecessary with good seedlings.",
          "The site still needs assessment and planted trees need monitoring."
        ],
        "explain": "Nursery performance and field outcomes are different stages; good seedlings do not replace site selection or post-planting monitoring."
      }
    }
  },
  "trang": {
    "id": "trang",
    "name": "Trang",
    "latin": "Kandelia obovata",
    "icon": "🌱",
    "summary": "Nhận diện trụ mầm Trang, chọn giống chín và bảo quản, cấy trụ mầm đúng cách.",
    "roundLabels": [
      "Nhận diện trụ mầm",
      "Chọn giống chín",
      "Giữ chồi nguyên",
      "Giữ ẩm, tránh nắng",
      "Cắm đúng chiều"
    ],
    "events": [
      {
        "id": "trang-propagule-identity",
        "day": 1,
        "icon": "🔍",
        "correct": 2,
        "deltaBad": -18,
        "sources": [
          "afoco-nursery"
        ],
        "vi": {
          "tag": "Nhận diện cây Trang",
          "title": "Thứ dài dài trên cây là gì?",
          "desc": "Trên cây Trang mẹ, bạn thấy những phần dài buông xuống, gắn với quả. Nhóm đang quan sát gì?",
          "answers": [
            "Những rễ thở mọc từ cành để chạm xuống bùn.",
            "Những cành khô cần cắt bỏ trước khi lấy giống.",
            "Những trụ mầm, vật liệu có thể dùng để nhân giống."
          ],
          "explain": "Trang tạo trụ mầm khi còn gắn trên cây mẹ; cách nhận diện và xử lý giống khác với hạt nhỏ trong quả Bần chua."
        },
        "en": {
          "tag": "Meet Kandelia",
          "title": "What is hanging from the tree?",
          "desc": "On a Kandelia parent tree, long structures hang downward while attached to fruits. What are you observing?",
          "answers": [
            "Breathing roots extending from branches toward the mud.",
            "Dead branches that should be pruned before collecting seed.",
            "Propagules that can serve as planting material."
          ],
          "explain": "Kandelia develops propagules while attached to the parent tree, requiring different identification and handling from small Sonneratia seeds."
        }
      },
      {
        "id": "trang-mature-selection",
        "day": 7,
        "icon": "✅",
        "correct": 1,
        "deltaBad": -18,
        "sources": [
          "afoco-nursery"
        ],
        "vi": {
          "tag": "Chọn vật liệu giống",
          "title": "Chọn trụ mầm nào?",
          "desc": "Có nhiều trụ mầm Trang với độ chín khác nhau. Dấu hiệu nào giúp chọn vật liệu phù hợp hơn?",
          "answers": [
            "Chọn trụ mầm non nhất vì màu xanh nhìn tươi hơn.",
            "Chọn trụ mầm chín có vòng nhẫn, khỏe và nguyên vẹn.",
            "Chỉ chọn trụ mầm dài nhất, dù đầu chồi đã bị gãy."
          ],
          "explain": "Hướng dẫn dùng dấu hiệu vòng nhẫn để nhận biết độ chín của trụ mầm Trang, đồng thời loại vật liệu non hoặc bị hư hại."
        },
        "en": {
          "tag": "Selecting planting material",
          "title": "Which propagule would you choose?",
          "desc": "You have Kandelia propagules at different stages of maturity. Which feature helps identify more suitable material?",
          "answers": [
            "Choose the youngest ones because their green colour looks fresher.",
            "Choose mature, healthy, intact propagules showing the maturity ring.",
            "Choose only the longest ones, even when their buds are broken."
          ],
          "explain": "The guidance uses a maturity ring to help identify ripe Kandelia propagules and excludes immature or damaged material."
        }
      },
      {
        "id": "trang-bud-transport",
        "day": 14,
        "icon": "🧺",
        "correct": 0,
        "deltaBad": -18,
        "sources": [
          "afoco-nursery"
        ],
        "vi": {
          "tag": "Vận chuyển trụ mầm",
          "title": "Giữ nguyên chồi ngọn",
          "desc": "Cần chuyển các trụ mầm Trang vừa thu hái về vườn ươm. Cách nào phù hợp hơn?",
          "answers": [
            "Xếp nhẹ, tránh dập thân và gãy chồi ngọn.",
            "Nén chặt dưới các bao nặng để trụ mầm khỏi xê dịch.",
            "Bẻ bớt chồi ngọn để các trụ mầm có chiều dài bằng nhau."
          ],
          "explain": "Trụ mầm Trang cần được bảo vệ khỏi dập nát và gãy chồi khi thu hái, bảo quản và vận chuyển."
        },
        "en": {
          "tag": "Transporting propagules",
          "title": "Protect the growing tip",
          "desc": "Freshly collected Kandelia propagules must reach the nursery. Which handling method is more appropriate?",
          "answers": [
            "Pack them gently to avoid crushing and broken growing tips.",
            "Compress them beneath heavy sacks to stop movement.",
            "Break off their buds so all propagules have equal lengths."
          ],
          "explain": "Kandelia propagules need protection from crushing and bud damage during collection, storage and transport."
        }
      },
      {
        "id": "trang-moist-storage",
        "day": 21,
        "icon": "💧",
        "correct": 2,
        "deltaBad": -18,
        "sources": [
          "afoco-nursery"
        ],
        "vi": {
          "tag": "Chờ cấy vào bầu",
          "title": "Chưa cấy kịp thì để ở đâu?",
          "desc": "Vườn ươm chưa cấy hết số trụ mầm Trang trong ngày. Phần còn lại nên được xử lý ra sao?",
          "answers": [
            "Trải ngoài nắng để bề mặt khô rồi mới cất.",
            "Để trong bao kín khô, chờ gom đủ đợt lớn mới cấy.",
            "Giữ ẩm ở nơi thoáng mát và sắp xếp cấy sớm."
          ],
          "explain": "Hướng dẫn khuyến nghị cấy trụ mầm Trang sớm; nếu phải chờ, giữ ẩm và thoáng mát thay vì phơi nắng hoặc cất khô."
        },
        "en": {
          "tag": "Before potting",
          "title": "Where should waiting propagules go?",
          "desc": "The nursery cannot pot all its Kandelia propagules today. How should the remaining material be handled?",
          "answers": [
            "Spread it in direct sun to dry before storage.",
            "Keep it in sealed, dry sacks until a large batch accumulates.",
            "Keep it moist in a cool, airy place and arrange prompt potting."
          ],
          "explain": "The guidance recommends prompt potting of Kandelia propagules and moist, shaded temporary storage rather than drying."
        }
      },
      {
        "id": "trang-planting-polarity",
        "day": 30,
        "icon": "⬇️",
        "correct": 1,
        "deltaBad": -18,
        "sources": [
          "afoco-nursery",
          "afoco-planting"
        ],
        "vi": {
          "tag": "Cấy trụ mầm",
          "title": "Cắm đúng chiều mới đúng cách",
          "desc": "Bạn chuẩn bị cấy một trụ mầm Trang khỏe vào bầu. Cách đặt nào phù hợp?",
          "answers": [
            "Đặt ngang rồi lấp kín cả trụ mầm và chồi ngọn.",
            "Cắm phần đuôi xuống đất, giữ chồi ngọn hướng lên.",
            "Cắm chồi ngọn xuống bùn, để phần đuôi nhô lên."
          ],
          "explain": "Khi cấy trụ mầm Trang, phần đuôi được cắm xuống đất và phần chồi hướng lên, tránh đảo ngược hoặc vùi kín trụ mầm."
        },
        "en": {
          "tag": "Potting a propagule",
          "title": "Which end goes down?",
          "desc": "You are ready to pot a healthy Kandelia propagule. Which orientation is appropriate?",
          "answers": [
            "Lay it horizontally and cover both the propagule and its bud.",
            "Insert its lower end into the soil with the growing tip upward.",
            "Push the growing tip into the mud with the lower end upward."
          ],
          "explain": "Kandelia propagules are inserted lower-end first with the growing tip upward, avoiding inversion or complete burial."
        }
      }
    ],
    "tiebreak": {
      "id": "trang-tiebreak-salinity-context",
      "day": 30,
      "icon": "📚",
      "correct": 0,
      "deltaBad": -18,
      "sources": [
        "afoco-nursery",
        "afoco-planting"
      ],
      "vi": {
        "tag": "Câu phụ Trang",
        "title": "Hai tài liệu, hai khoảng độ mặn?",
        "desc": "Bạn thấy các khoảng độ mặn khác nhau trong phần giới thiệu loài và hướng dẫn trồng Trang. Nên hiểu thế nào?",
        "answers": [
          "Đọc bối cảnh, giai đoạn cây và điều kiện áp dụng trước khi dùng.",
          "Chọn khoảng mặn cao hơn vì càng mặn thì Trang càng phát triển tốt.",
          "Chọn một khoảng rồi dùng làm ranh giới sống/chết cho mọi cây Trang."
        ],
        "explain": "Các khoảng tham khảo phụ thuộc bối cảnh và giai đoạn áp dụng; không suy thành một mức tối ưu hoặc ngưỡng sống/chết chung cho mọi nơi."
      },
      "en": {
        "tag": "Kandelia tiebreak",
        "title": "Different salinity ranges?",
        "desc": "A species introduction and planting guidance give different salinity ranges for Kandelia. How should you interpret them?",
        "answers": [
          "Check context, plant stage and applicable site conditions first.",
          "Choose the higher range because more salt always improves growth.",
          "Use one range as the survival boundary for every Kandelia plant."
        ],
        "explain": "Reference ranges depend on their context and plant stage; they do not establish one universal optimum or survival threshold."
      }
    }
  },
  "su": {
    "id": "su",
    "name": "Sú",
    "latin": "Aegiceras corniculatum",
    "icon": "🍃",
    "summary": "Nhận diện quả cong, đối chiếu nền bãi và độ mặn, chọn cây giống rồi tính kết quả theo dõi.",
    "roundLabels": [
      "Quả Sú",
      "Nền bãi",
      "Độ mặn",
      "Cây giống",
      "Ô theo dõi"
    ],
    "events": [
      {
        "id": "su-fruit",
        "day": 1,
        "icon": "🍃",
        "correct": 2,
        "deltaBad": -18,
        "sources": [
          "nparks-su"
        ],
        "vi": {
          "tag": "Nhận diện Sú",
          "title": "Tìm đúng quả Sú",
          "desc": "Ba khay giống bị mất nhãn. Đặc điểm quả nào giúp bạn nhận ra khay Sú?",
          "answers": [
            "Quả tròn, thịt mềm chứa nhiều hạt nhỏ.",
            "Trụ mầm dài, tương đối thẳng, giống một chiếc bút.",
            "Quả thon, đầu nhọn, cong như chiếc sừng nhỏ."
          ],
          "explain": "Quả Sú thon và cong hình sừng, khác quả thịt nhiều hạt của Bần chua. Cần đối chiếu thêm mẫu hoặc ảnh đã xác định loài khi lập hồ sơ giống."
        },
        "en": {
          "tag": "Recognizing Aegiceras",
          "title": "Which tray holds Aegiceras fruit?",
          "desc": "Three seed trays have lost their labels. Which fruit feature points to Aegiceras corniculatum?",
          "answers": [
            "Round, fleshy fruits containing many small seeds.",
            "Long, relatively straight, pencil-like propagules.",
            "Slender, pointed fruits curved like little horns."
          ],
          "explain": "Aegiceras has slender, horn-shaped curved fruits, unlike the fleshy, many-seeded fruit of Sonneratia. Confirm identity against a verified specimen or image before labeling a seed lot."
        }
      },
      {
        "id": "su-substrate",
        "day": 7,
        "icon": "🟫",
        "correct": 0,
        "deltaBad": -18,
        "sources": [
          "tcvn8761"
        ],
        "vi": {
          "tag": "Đọc điều kiện lập địa",
          "title": "Sú sẽ về bãi nào?",
          "desc": "Theo bảng tham khảo TCVN 8761-3:2020 cho Sú, bãi nào đáng ưu tiên khảo sát hơn?",
          "answers": [
            "Nền bùn chặt hoặc sét chặt, chế độ triều thấp đến trung bình.",
            "Nền cát đang bị cuốn trôi, chỉ ít ngập lúc quan sát.",
            "Chỗ ngập sâu kéo dài, chưa kiểm tra nền đất."
          ],
          "explain": "Bảng tham khảo nêu bùn chặt/sét chặt và chế độ triều thấp đến trung bình cho Sú. Đây là gợi ý khảo sát, chưa đủ để chốt trồng hoặc bảo đảm cây sống."
        },
        "en": {
          "tag": "Reading site guidance",
          "title": "Where should Aegiceras be surveyed?",
          "desc": "Using the Aegiceras site guidance in TCVN 8761-3:2020, which site deserves closer assessment first?",
          "answers": [
            "Firm mud or firm clay, with a low-to-moderate tidal regime.",
            "Actively eroding sand, briefly exposed during one visit.",
            "A deeply and persistently flooded area with unexamined soil."
          ],
          "explain": "The reference table lists firm mud/clay and a low-to-moderate tidal regime for Aegiceras. This guides assessment; it does not establish planting suitability or guarantee survival."
        }
      },
      {
        "id": "su-salinity",
        "day": 14,
        "icon": "🧪",
        "correct": 1,
        "deltaBad": -19,
        "sources": [
          "tcvn8761",
          "qd1205"
        ],
        "vi": {
          "tag": "Đối chiếu độ mặn",
          "title": "Đo được 30‰: kết luận gì?",
          "desc": "Bãi dự kiến trồng Sú đo được 30‰, trong khi bảng tham khảo ghi 10–25‰. Bạn nên xử lý thế nào?",
          "answers": [
            "Kết luận mọi cây Sú ở đó sẽ chết.",
            "Đo kiểm chứng, xem biến động độ mặn và đánh giá lại lập địa trước khi chốt.",
            "Đổi con số 30‰ thành tỷ lệ sống 30%."
          ],
          "explain": "30‰ nằm ngoài khoảng tham khảo đang dùng. Khoảng này là hướng dẫn lập địa, không phải ngưỡng chết; cần đo và đánh giá thêm."
        },
        "en": {
          "tag": "Checking salinity guidance",
          "title": "A reading of 30 ppt: what follows?",
          "desc": "A proposed Aegiceras site measures 30 ppt; the reference table lists 10–25 ppt. What should you do?",
          "answers": [
            "Conclude that every Aegiceras plant there will die.",
            "Verify the reading, examine salinity variation and reassess the site before deciding.",
            "Convert 30 ppt into a 30% survival rate."
          ],
          "explain": "30 ppt is outside the guidance range being used. That range describes planting-site guidance, not a mortality threshold; further measurement and assessment are needed."
        }
      },
      {
        "id": "su-planting-stock",
        "day": 21,
        "icon": "🌱",
        "correct": 2,
        "deltaBad": -18,
        "sources": [
          "qd1205"
        ],
        "vi": {
          "tag": "Chọn vật liệu trồng",
          "title": "Quả cong chưa phải cây xuất vườn",
          "desc": "Theo hướng dẫn trồng rừng Sú đang tham khảo, nhóm nên chuẩn bị loại vật liệu nào để đưa ra bãi trồng?",
          "answers": [
            "Một túi quả cong chưa phân loại, rải đều ra bãi.",
            "Chỉ chọn những cành Sú trông cao nhất rồi cắm xuống bãi.",
            "Cây con có bầu đạt yêu cầu, khỏe và phù hợp điều kiện bãi."
          ],
          "explain": "Phần trồng rừng Sú của hướng dẫn 1205 sử dụng cây con có bầu. Quả thu hái cần qua phân loại và tạo cây giống, không được mặc định tương đương cây đạt yêu cầu đem trồng."
        },
        "en": {
          "tag": "Choosing planting stock",
          "title": "A curved fruit is not a nursery-ready tree",
          "desc": "Under the Aegiceras forest-planting guidance being used, what should the team prepare for outplanting?",
          "answers": [
            "Unsorted curved fruits to scatter across the site.",
            "The tallest-looking Aegiceras branches to push into the mud.",
            "Healthy potted seedlings that meet the requirements for the site."
          ],
          "explain": "The Aegiceras planting section of Decision 1205 uses potted seedlings. Collected fruits must be selected and raised; they are not automatically equivalent to suitable outplanting stock."
        }
      },
      {
        "id": "su-monitoring-count",
        "day": 30,
        "icon": "📋",
        "correct": 1,
        "deltaBad": -18,
        "sources": [
          "game-method"
        ],
        "vi": {
          "tag": "Đọc ô theo dõi",
          "title": "36 trên 40 là bao nhiêu?",
          "desc": "Một ô giả định ban đầu có 40 cây Sú. Lần kiểm tra này ghi nhận 36 cây còn sống. Báo cáo nào chính xác?",
          "answers": [
            "Tỷ lệ sống của toàn bộ rừng Hải Phòng là 90%.",
            "Tỷ lệ sống ghi nhận trong ô ở lần kiểm tra này là 90%.",
            "Rừng đã phục hồi bền vững vì 36 cây còn sống."
          ],
          "explain": "36/40 × 100 = 90%. Kết quả chỉ mô tả ô và thời điểm đã kiểm tra; không suy rộng thành kết quả cả vùng hoặc thành công phục hồi lâu dài."
        },
        "en": {
          "tag": "Reading a monitoring plot",
          "title": "What does 36 out of 40 mean?",
          "desc": "An illustrative plot originally held 40 Aegiceras seedlings. At this visit, 36 are recorded alive. Which report is accurate?",
          "answers": [
            "Survival across all Hai Phong mangroves is 90%.",
            "Recorded survival in this plot at this visit is 90%.",
            "Long-term restoration has succeeded because 36 plants remain alive."
          ],
          "explain": "36/40 × 100 = 90%. This describes the observed plot and visit, not regional performance or long-term restoration success."
        }
      }
    ],
    "tiebreak": {
      "id": "su-tiebreak",
      "icon": "🔍",
      "correct": 0,
      "deltaBad": -18,
      "sources": [
        "game-method"
      ],
      "vi": {
        "tag": "Câu phụ của Sú",
        "title": "80 điểm có phải 80% sống?",
        "desc": "Phần khảo sát trong game cho một kịch bản trồng Sú 80/100 điểm. Đội nên hiểu con số này thế nào?",
        "answers": [
          "Là điểm mô phỏng để học; chưa thể đổi thành tỷ lệ sống ngoài thực địa.",
          "Chắc chắn 80 trong 100 cây Sú sẽ sống.",
          "Đã đủ căn cứ bỏ qua khảo sát nền bãi và thủy triều."
        ],
        "explain": "Điểm nội bộ của trò chơi chưa được hiệu chuẩn bằng dữ liệu thực địa. Tỷ lệ sống cần được theo dõi từ cây trồng và số liệu quan sát thực tế."
      },
      "en": {
        "tag": "Aegiceras tiebreak",
        "title": "Does 80 points mean 80% survival?",
        "desc": "The game's site screen gives an Aegiceras scenario 80/100 points. How should the team interpret that number?",
        "answers": [
          "As a learning score that cannot yet be converted into field survival.",
          "As a guarantee that 80 out of 100 seedlings will survive.",
          "As enough evidence to skip substrate and tidal surveys."
        ],
        "explain": "The game's internal score has not been calibrated using field data. Survival must be monitored using planted individuals and actual observations."
      }
    }
  }
};
