/*
 * V3 REAL PHOTOGRAPH REFERENCE GALLERY.
 * All Wikimedia filenames refer to real documentary photographs, not AI art.
 * Important: these are different individuals / different dates, NOT one time-lapse.
 * Empty photo stages are intentional: do not pretend an unverified image is genuine evidence.
 * To add your own laboratory/field media: use local paths such as
 *   assets/real/ban-germination.jpg or assets/video/ban.mp4
 * and record photographer, date, species, place, license/permission.
 */
(() => {
  const wc = name => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=1000`;
  const page = name => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name).replaceAll('%20','_')}`;
  const frame = (file, vi, en, author, license, noteVi, noteEn) => ({src:file?wc(file):null,source:file?page(file):null,vi,en,author,license,noteVi,noteEn});
  window.MG_MEDIA = {
    sites: {
      estuary: wc('Mangrove at estuary of Nishihama River.jpg'),
      sheltered: wc('Sundarban Mudflats during low tide, Sundarban Tiger Reserve, West Bengal, India 02.jpg'),
      exposed: wc('Mangrove trees growing at water edge with eroded beach.jpg')
    },
    siteInfo: {
      estuary: {source: page('Mangrove at estuary of Nishihama River.jpg'), author:'Syced', license:'CC0', placeVi:'Cửa sông Nishihama, Nhật Bản', placeEn:'Nishihama River estuary, Japan'},
      sheltered: {source: page('Sundarban Mudflats during low tide, Sundarban Tiger Reserve, West Bengal, India 02.jpg'),author:'Kingshuk Mondal',license:'CC BY 4.0',placeVi:'Bãi bùn Sundarbans, Ấn Độ',placeEn:'Sundarbans mudflats, India'},
      exposed: {source: page('Mangrove trees growing at water edge with eroded beach.jpg'),author:'Steve Hillebrand / USFWS',license:'Public Domain',placeVi:'Bờ biển xói lở (ảnh USFWS)',placeEn:'Eroded coastline (USFWS photo)'}
    },
    species: {
      ban: {
        card:wc('Sonne caseo 080627 0100 Fr smlu.jpg'),
        frames:[
          frame('Sonne caseo 080627 0100 Fr smlu.jpg','Quả và nguồn hạt','Fruit and seed source','Wibowo Djatmiko','CC BY-SA 3.0 / GFDL','Ảnh quả Bần chua thật; hạt nhỏ nằm trong quả.','Real Sonneratia fruit; small seeds are inside.'),
          frame('Sonne caseo 080627 0126 Fr smlu.jpg','Hạt trong quả Bần chua','Seeds inside opened fruit','Wibowo Djatmiko','CC BY-SA 3.0 / GFDL','Ảnh quả Bần chua bổ đôi cho thấy hạt. Đây CHƯA PHẢI ảnh hạt đang nảy mầm. Xem tài liệu khoa học gốc để quan sát nảy mầm thật.','Opened fruit shows real seeds, NOT a germinating seed. Open the research guide for a genuine germination photograph.'),
          frame('Sonneratia caseolaris in Kannur.jpg','Bần chua trong môi trường tự nhiên','Sonneratia in natural habitat','Shagil Kannur','CC BY-SA 4.0','Ảnh đúng loài nhưng không xác định được tuổi cây; KHÔNG dùng ảnh này để chứng minh giai đoạn cây mầm. Ảnh cây con thật có trong tài liệu hướng dẫn trang 18.','Correct species, but age is not established; this is NOT evidence of an early seedling. The nursery manual on page 18 shows actual young seedlings.'),
          frame('Sonneratia caseolaris in Kannur 2.jpg','Cây đã phát triển','Established mangrove','Shagil Kannur','CC BY-SA 3.0','Ảnh một cây khác của cùng loài, không phải cây mọc từ hạt trong ảnh đầu.','Another individual of the same species, not grown from the fruit in the first image.')
        ],
        guide:'https://tfcakalimantan.org/wp-content/uploads/2024/03/Buku-Persemaian-Sonneratia-YML.pdf#page=18',
        video:''
      },
      trang: {
        card:wc('Kandelia obovata Propagules2.jpg'),
        frames:[
          frame('Kandelia obovata Propagules.jpg','Trụ mầm trên cây mẹ','Propagule on parent tree','Anonymous Powered','CC BY 3.0','Trang hình thành trụ mầm khi còn gắn trên cây mẹ; không giống hạt Bần chua.','Kandelia forms a propagule while still attached to the parent tree.'),
          frame('Kandelia obovata Propagules2.jpg','Trụ mầm tiếp tục phát triển','Developing propagule','Anonymous Powered','CC BY 3.0','Ảnh trụ mầm của cùng loài; không phải chuỗi ghi hình cùng một trụ mầm.','Same species, but not sequential footage of one propagule.'),
          frame('Kandelia obovata 1.jpg','Cây Trang ngoài tự nhiên','Kandelia in habitat','Minghong','GFDL / CC BY-SA 3.0','Ảnh cây Trang đã hiện diện ngoài môi trường; chưa xác minh là giai đoạn nảy lá đầu tiên.','Real Kandelia in the field; its exact seedling age is not established.'),
          frame('Kandelia obovata at Ting Kok mangrove.JPG','Cây Trang đã phát triển','Established Kandelia','Itsmine','CC BY-SA 3.0','Ảnh một cá thể Trang trưởng thành khác.','Photograph of another established Kandelia.')
        ],
        guide:'https://commons.wikimedia.org/wiki/Category:Kandelia_obovata',
        video:''
      },
      su: {
        card:wc('Aegiceras corniculatum fruits.jpg'),
        frames:[
          frame('Aegiceras corniculatum fruits.jpg','Quả Sú','River-mangrove fruit','Vengolis','CC BY-SA 3.0','Ảnh quả Sú thật, đặc điểm hình thái cong đặc trưng.','Real Aegiceras fruit with characteristic curved appearance.'),
          frame('Aegiceras corniculatum 07708.jpg','Sú: ảnh đặc điểm hình thái','Aegiceras botanical reference','Vengolis','CC BY-SA 4.0','Ảnh tư liệu thật của loài Sú; KHÔNG được coi là ảnh hạt đang nảy mầm. Xem sơ đồ nảy mầm được xác nhận trong tài liệu Sri Lanka (Hình A3).','A real species photograph, NOT proof of germination. Refer to the published germination diagram (Sri Lanka Guidelines, Figure A3).'),
          frame('Aegiceras corniculatum at Muzhappilangad, Kannur 2.jpg','Sú ngoài tự nhiên (ảnh tham khảo)','Aegiceras in natural habitat','Shagil Kannur','CC BY-SA 4.0','Ảnh đúng loài nhưng KHÔNG xác định được đây là cây Sú non. Để quan sát cây Sú con thật, xem Mangrove Manual trang 55.','Correct species, but NOT verified as a young seedling. See a genuine nursery seedling photograph in Mangrove Manual, page 55.'),
          frame('Aegiceras corniculatum at Muzhappilangad, Kannur.jpg','Cây Sú trong môi trường sống','Aegiceras in its habitat','Shagil Kannur','CC BY-SA 4.0','Ảnh cành/cây Sú trong tự nhiên; khác cá thể với các ảnh trước.','Photograph of Aegiceras in natural habitat, not the same specimen as earlier frames.')
        ],
        guide:'https://www.drcsc.org/SOH/Publication/MANGROVE%20MANUAL.pdf#page=55',
        video:''
      }
    }
  };
})();
