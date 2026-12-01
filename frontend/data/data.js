/* Content and simplified game rules. Educational scenarios for mangrove learning. */
window.MG_DATA = {
  sites: [
    {
      id: 'estuary',
      vi: {
        title: 'Cửa sông',
        short: 'Nước lợ, bãi bùn mềm',
        detail: 'Khu vực gần cửa sông có dòng chảy và độ mặn biến động theo mùa.',
        hint: 'Quan sát độ mặn, dòng chảy và chế độ ngập triều.'
      },
      en: {
        title: 'Estuary',
        short: 'Brackish water, soft mud',
        detail: 'Estuary setting with changing water flow and seasonal salinity.',
        hint: 'Observe salinity, water flow, and tidal inundation.'
      }
    },
    {
      id: 'sheltered',
      vi: {
        title: 'Bãi kín sóng',
        short: 'Ngập triều, ít sóng lớn',
        detail: 'Bãi bùn được che chắn sóng nhưng vẫn chịu tác động thủy triều.',
        hint: 'Kiểm tra nền đất và khả năng trao đổi nước.'
      },
      en: {
        title: 'Sheltered mudflat',
        short: 'Tidal flat, low wave energy',
        detail: 'Low-wave mudflat still influenced by daily tidal cycles.',
        hint: 'Assess substrate stability and water exchange.'
      }
    },
    {
      id: 'exposed',
      vi: {
        title: 'Bãi ngoài',
        short: 'Sóng mạnh, dễ xói lở',
        detail: 'Vùng ven bờ chịu sóng lớn và nguy cơ xói lở cao.',
        hint: 'Cần đánh giá rủi ro sóng và dòng chảy trước khi trồng.'
      },
      en: {
        title: 'Exposed shore',
        short: 'Strong waves, high erosion risk',
        detail: 'Exposed coast with strong wave action and erosion risk.',
        hint: 'Evaluate wave exposure and shoreline stability first.'
      }
    }
  ],
  species: [
    {
      id: 'ban',
      latin: 'Sonneratia caseolaris',
      vi: { title: 'Bần chua', note: 'Loài thường gặp ở cửa sông' },
      en: { title: 'Crabapple mangrove', note: 'Common in brackish estuaries' }
    },
    {
      id: 'trang',
      latin: 'Kandelia obovata',
      vi: { title: 'Trang', note: 'Phổ biến tại bãi triều che chắn' },
      en: { title: 'Kandelia', note: 'Suited to sheltered tidal flats' }
    },
    {
      id: 'su',
      latin: 'Aegiceras corniculatum',
      vi: { title: 'Sú', note: 'Ưa nền bùn sét chặt, ít sóng' },
      en: { title: 'River mangrove', note: 'Prefers firm mud or clay' }
    }
  ],
  compatibility: {
    estuary: { ban: 10, trang: 0, su: 2 },
    sheltered: { ban: 0, trang: 10, su: 8 },
    exposed: { ban: -12, trang: -12, su: -12 }
  },
  events: [
    {
      day: 1,
      deltaBad: -18,
      vi: {
        tag: 'Thử thách thủy triều',
        title: 'Thủy triều dâng cao',
        desc: 'Nước lên và ngập bãi trồng. Bạn nên kiểm tra điều gì trước tiên?',
        answers: [
          'Kiểm tra chế độ ngập và khả năng trao đổi nước quanh cây.',
          'Tưới thêm nước ngọt liên tục.',
          'Xây đê chặn hoàn toàn nước triều.'
        ],
        explain: 'Rừng ngập mặn cần điều kiện thủy văn phù hợp. Chế độ ngập, tần suất triều và lưu thông nước thường quan trọng hơn việc tưới nước theo thói quen.'
      },
      en: {
        tag: 'Tidal challenge',
        title: 'The tide is rising',
        desc: 'Tidal water covers the planting site. What should you assess first?',
        answers: [
          'Check tidal inundation and water exchange around the tree.',
          'Continuously add fresh water.',
          'Build a barrier to block all tidal water.'
        ],
        explain: 'Mangroves depend on suitable hydrology. Tidal frequency, duration, and water circulation matter more than routine watering.'
      },
      correct: 0
    },
    {
      day: 7,
      deltaBad: -17,
      vi: {
        tag: 'Chăm sóc cây',
        title: 'Rác mắc quanh gốc',
        desc: 'Sau một đợt nước lớn, túi nylon và rác mắc ở rễ cây non. Bạn sẽ làm gì?',
        answers: [
          'Bỏ mặc vì rác không ảnh hưởng đến cây.',
          'Thu gom rác an toàn, tránh gây hư hại cho rễ.',
          'Nhổ cây lên để rửa sạch toàn bộ rễ.'
        ],
        explain: 'Thu gom rác cần được thực hiện an toàn, hạn chế làm tổn thương rễ và xáo trộn lớp bùn.'
      },
      en: {
        tag: 'Care mission',
        title: 'Litter at the roots',
        desc: 'After a high tide, plastic and debris are trapped around your seedling. What will you do?',
        answers: [
          'Leave it; litter never harms plants.',
          'Remove litter carefully without damaging the roots.',
          'Uproot the seedling to wash all roots.'
        ],
        explain: 'Litter removal should be done safely, limiting damage to roots and disturbance of the muddy substrate.'
      },
      correct: 1
    },
    {
      day: 14,
      deltaBad: -19,
      vi: {
        tag: 'Theo dõi môi trường',
        title: 'Độ mặn thay đổi',
        desc: 'Một số lá đổi màu và độ mặn đo được tăng lên. Bạn chọn hành động nào?',
        answers: [
          'Đổ nước ngọt liên tục dù chưa đo lại.',
          'Kết luận cây đã chết ngay lập tức.',
          'Đo lại độ mặn và kiểm tra thủy văn, tình trạng cây.'
        ],
        explain: 'Lá đổi màu có thể do nhiều nguyên nhân. Hãy thu thập dữ liệu và đánh giá điều kiện môi trường trước khi can thiệp.'
      },
      en: {
        tag: 'Environmental monitoring',
        title: 'Salinity is changing',
        desc: 'Some leaves have changed color, and measured salinity has increased. What is the best response?',
        answers: [
          'Add unlimited freshwater without measuring again.',
          'Conclude immediately that the tree is dead.',
          'Measure salinity again and assess the plant and water flow.'
        ],
        explain: 'Leaf discoloration may have several causes. Gather evidence and assess environmental conditions before intervening.'
      },
      correct: 2
    },
    {
      day: 21,
      deltaBad: -28,
      deltaGood: 2,
      storm: true,
      vi: {
        tag: 'Cảnh báo khẩn cấp',
        title: 'Bão đang đến',
        desc: 'Dự báo một cơn bão có sóng mạnh sắp đi qua. Bạn sẽ làm gì?',
        answers: [
          'Tưới nhiều nước để cây chống chịu bão.',
          'Đánh giá mức phơi nhiễm sóng và phương án bảo vệ phù hợp.',
          'Không làm gì; cây ngập mặn chịu được mọi cơn bão.'
        ],
        explain: 'Sóng và dòng chảy mạnh có thể làm bật gốc cây non. Biện pháp bảo vệ phải phù hợp với điều kiện địa điểm.'
      },
      en: {
        tag: 'Storm warning',
        title: 'A storm is coming',
        desc: 'A storm with strong waves is approaching. What will you do?',
        answers: [
          'Water the tree heavily to make it storm-proof.',
          'Assess wave exposure and appropriate protection options.',
          'Do nothing; mangroves survive every storm.'
        ],
        explain: 'Strong waves and currents can uproot young trees. Protection depends on local site conditions.'
      },
      correct: 1
    },
    {
      day: 30,
      deltaBad: -18,
      vi: {
        tag: 'Đánh giá phục hồi',
        title: '30 ngày đã trôi qua',
        desc: 'Bạn cần đánh giá kết quả dự án trồng rừng. Chỉ số nào quan trọng?',
        answers: [
          'Chỉ đếm số cây đã trồng.',
          'Chỉ tính lượt thích bài viết chiến dịch.',
          'Theo dõi tỷ lệ sống, sinh trưởng và điều kiện môi trường.'
        ],
        explain: 'Hiệu quả phục hồi không chỉ là số cây đã trồng. Cần theo dõi sự tồn tại, sinh trưởng và điều kiện sinh thái theo thời gian.'
      },
      en: {
        tag: 'Restoration review',
        title: '30 days later',
        desc: 'You must evaluate the restoration project. Which indicators matter?',
        answers: [
          'Only count seedlings planted.',
          'Only count likes on campaign posts.',
          'Track survival, growth, and environmental conditions.'
        ],
        explain: 'Restoration outcomes involve more than initial planting numbers. Track survival, growth, and ecological conditions over time.'
      },
      correct: 2
    }
  ]
};
