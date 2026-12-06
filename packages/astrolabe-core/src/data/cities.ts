/**
 * 内置离线城市库。
 *
 * - 中国大陆城市统一使用 IANA 时区 `Asia/Shanghai`；由 tzdata 提供历史偏移，
 *   可正确处理 1949–1986 年的「东五区至东八区」以及 1986–1991 年的夏令时。
 * - 港澳台与世界城市使用各自的 IANA 时区，自动处理各地历史夏令时。
 * - 经纬度为城市中心参考值，精度约 0.1°，对宫位与轴点的影响远小于出生时间的误差。
 */

export interface City {
  id: string;
  /** 中文名称 */
  name: string;
  /** 拼音 / 英文名称 */
  nameEn: string;
  /** 省 / 州 */
  province: string;
  /** 国家 */
  country: string;
  latitude: number;
  longitude: number;
  /** IANA 时区 */
  timezone: string;
}

type CityTuple = readonly [
  name: string,
  nameEn: string,
  province: string,
  country: string,
  lat: number,
  lon: number,
  timezone: string,
];

const CN = '中国';

const RAW: readonly CityTuple[] = [
  // ── 直辖市与特别行政区 ──
  ['北京', 'Beijing', '北京', CN, 39.9042, 116.4074, 'Asia/Shanghai'],
  ['上海', 'Shanghai', '上海', CN, 31.2304, 121.4737, 'Asia/Shanghai'],
  ['天津', 'Tianjin', '天津', CN, 39.3434, 117.3616, 'Asia/Shanghai'],
  ['重庆', 'Chongqing', '重庆', CN, 29.563, 106.5516, 'Asia/Shanghai'],
  ['香港', 'Hong Kong', '香港', '中国香港', 22.3193, 114.1694, 'Asia/Hong_Kong'],
  ['澳门', 'Macau', '澳门', '中国澳门', 22.1987, 113.5439, 'Asia/Macau'],
  ['台北', 'Taipei', '台北', '中国台湾', 25.033, 121.5654, 'Asia/Taipei'],
  ['高雄', 'Kaohsiung', '高雄', '中国台湾', 22.6273, 120.3014, 'Asia/Taipei'],
  ['台中', 'Taichung', '台中', '中国台湾', 24.1477, 120.6736, 'Asia/Taipei'],

  // ── 广东 ──
  ['广州', 'Guangzhou', '广东', CN, 23.1291, 113.2644, 'Asia/Shanghai'],
  ['深圳', 'Shenzhen', '广东', CN, 22.5431, 114.0579, 'Asia/Shanghai'],
  ['珠海', 'Zhuhai', '广东', CN, 22.2707, 113.5767, 'Asia/Shanghai'],
  ['汕头', 'Shantou', '广东', CN, 23.3535, 116.6822, 'Asia/Shanghai'],
  ['佛山', 'Foshan', '广东', CN, 23.0219, 113.1214, 'Asia/Shanghai'],
  ['韶关', 'Shaoguan', '广东', CN, 24.8101, 113.5972, 'Asia/Shanghai'],
  ['湛江', 'Zhanjiang', '广东', CN, 21.2707, 110.3594, 'Asia/Shanghai'],
  ['肇庆', 'Zhaoqing', '广东', CN, 23.352, 112.4653, 'Asia/Shanghai'],
  ['江门', 'Jiangmen', '广东', CN, 22.5789, 113.0819, 'Asia/Shanghai'],
  ['阳江', 'Yangjiang', '广东', CN, 21.8578, 111.9822, 'Asia/Shanghai'],
  ['清远', 'Qingyuan', '广东', CN, 23.6822, 113.0561, 'Asia/Shanghai'],
  ['东莞', 'Dongguan', '广东', CN, 23.0207, 113.7518, 'Asia/Shanghai'],
  ['中山', 'Zhongshan', '广东', CN, 22.517, 113.3928, 'Asia/Shanghai'],
  ['潮州', 'Chaozhou', '广东', CN, 23.6567, 116.6323, 'Asia/Shanghai'],
  ['揭阳', 'Jieyang', '广东', CN, 23.5498, 116.3725, 'Asia/Shanghai'],
  ['云浮', 'Yunfu', '广东', CN, 22.9152, 112.0445, 'Asia/Shanghai'],

  // ── 浙江 ──
  ['杭州', 'Hangzhou', '浙江', CN, 30.2741, 120.1551, 'Asia/Shanghai'],
  ['宁波', 'Ningbo', '浙江', CN, 29.8683, 121.544, 'Asia/Shanghai'],
  ['温州', 'Wenzhou', '浙江', CN, 27.9938, 120.6994, 'Asia/Shanghai'],
  ['嘉兴', 'Jiaxing', '浙江', CN, 30.7522, 120.75, 'Asia/Shanghai'],
  ['湖州', 'Huzhou', '浙江', CN, 30.8922, 120.0879, 'Asia/Shanghai'],
  ['绍兴', 'Shaoxing', '浙江', CN, 30.0023, 120.581, 'Asia/Shanghai'],
  ['金华', 'Jinhua', '浙江', CN, 29.0784, 119.6474, 'Asia/Shanghai'],
  ['衢州', 'Quzhou', '浙江', CN, 28.97, 118.8593, 'Asia/Shanghai'],
  ['舟山', 'Zhoushan', '浙江', CN, 30.0165, 122.2072, 'Asia/Shanghai'],
  ['台州', 'Taizhou', '浙江', CN, 28.656, 121.4207, 'Asia/Shanghai'],
  ['丽水', 'Lishui', '浙江', CN, 28.4517, 119.9219, 'Asia/Shanghai'],

  // ── 江苏 ──
  ['南京', 'Nanjing', '江苏', CN, 32.0603, 118.7969, 'Asia/Shanghai'],
  ['苏州', 'Suzhou', '江苏', CN, 31.2989, 120.5853, 'Asia/Shanghai'],
  ['无锡', 'Wuxi', '江苏', CN, 31.4912, 120.3119, 'Asia/Shanghai'],
  ['常州', 'Changzhou', '江苏', CN, 31.8107, 119.9741, 'Asia/Shanghai'],
  ['徐州', 'Xuzhou', '江苏', CN, 34.2058, 117.2848, 'Asia/Shanghai'],
  ['南通', 'Nantong', '江苏', CN, 31.9802, 120.8943, 'Asia/Shanghai'],
  ['连云港', 'Lianyungang', '江苏', CN, 34.5967, 119.2216, 'Asia/Shanghai'],
  ['淮安', 'Huaian', '江苏', CN, 33.5975, 119.0213, 'Asia/Shanghai'],
  ['盐城', 'Yancheng', '江苏', CN, 33.3477, 120.1615, 'Asia/Shanghai'],
  ['扬州', 'Yangzhou', '江苏', CN, 32.3942, 119.4127, 'Asia/Shanghai'],
  ['镇江', 'Zhenjiang', '江苏', CN, 32.1877, 119.4525, 'Asia/Shanghai'],
  ['泰州', 'Taizhou', '江苏', CN, 32.4555, 119.923, 'Asia/Shanghai'],
  ['宿迁', 'Suqian', '江苏', CN, 33.9631, 118.2752, 'Asia/Shanghai'],

  // ── 安徽 ──
  ['合肥', 'Hefei', '安徽', CN, 31.8206, 117.2272, 'Asia/Shanghai'],
  ['芜湖', 'Wuhu', '安徽', CN, 31.3529, 118.4331, 'Asia/Shanghai'],
  ['蚌埠', 'Bengbu', '安徽', CN, 32.9153, 117.389, 'Asia/Shanghai'],
  ['淮南', 'Huainan', '安徽', CN, 32.6255, 117.0182, 'Asia/Shanghai'],
  ['马鞍山', 'Maanshan', '安徽', CN, 31.6704, 118.506, 'Asia/Shanghai'],
  ['淮北', 'Huaibei', '安徽', CN, 33.9552, 116.7947, 'Asia/Shanghai'],
  ['铜陵', 'Tongling', '安徽', CN, 30.9455, 117.8121, 'Asia/Shanghai'],
  ['安庆', 'Anqing', '安徽', CN, 30.5434, 117.063, 'Asia/Shanghai'],
  ['黄山', 'Huangshan', '安徽', CN, 29.7149, 118.3376, 'Asia/Shanghai'],
  ['滁州', 'Chuzhou', '安徽', CN, 32.3016, 118.3172, 'Asia/Shanghai'],
  ['阜阳', 'Fuyang', '安徽', CN, 32.8901, 115.8147, 'Asia/Shanghai'],
  ['宿州', 'Suzhou', '安徽', CN, 33.6461, 116.9641, 'Asia/Shanghai'],
  ['六安', 'Luan', '安徽', CN, 31.7529, 116.5078, 'Asia/Shanghai'],
  ['亳州', 'Bozhou', '安徽', CN, 33.8447, 115.7789, 'Asia/Shanghai'],
  ['池州', 'Chizhou', '安徽', CN, 30.665, 117.4892, 'Asia/Shanghai'],
  ['宣城', 'Xuancheng', '安徽', CN, 30.9457, 118.7587, 'Asia/Shanghai'],

  // ── 福建 ──
  ['福州', 'Fuzhou', '福建', CN, 26.0745, 119.2965, 'Asia/Shanghai'],
  ['厦门', 'Xiamen', '福建', CN, 24.4798, 118.0894, 'Asia/Shanghai'],
  ['泉州', 'Quanzhou', '福建', CN, 24.8741, 118.6757, 'Asia/Shanghai'],
  ['漳州', 'Zhangzhou', '福建', CN, 24.513, 117.6472, 'Asia/Shanghai'],
  ['莆田', 'Putian', '福建', CN, 25.431, 119.0078, 'Asia/Shanghai'],
  ['龙岩', 'Longyan', '福建', CN, 25.0752, 117.017, 'Asia/Shanghai'],
  ['三明', 'Sanming', '福建', CN, 26.2634, 117.6389, 'Asia/Shanghai'],
  ['南平', 'Nanping', '福建', CN, 26.6416, 118.1777, 'Asia/Shanghai'],
  ['宁德', 'Ningde', '福建', CN, 26.6659, 119.5479, 'Asia/Shanghai'],

  // ── 江西 ──
  ['南昌', 'Nanchang', '江西', CN, 28.682, 115.8579, 'Asia/Shanghai'],
  ['赣州', 'Ganzhou', '江西', CN, 25.831, 114.9339, 'Asia/Shanghai'],
  ['九江', 'Jiujiang', '江西', CN, 29.7051, 116.0019, 'Asia/Shanghai'],
  ['上饶', 'Shangrao', '江西', CN, 28.4551, 117.9432, 'Asia/Shanghai'],
  ['宜春', 'Yichun', '江西', CN, 27.8043, 114.3912, 'Asia/Shanghai'],
  ['吉安', 'Jian', '江西', CN, 27.1138, 114.9928, 'Asia/Shanghai'],
  ['抚州', 'Fuzhou', '江西', CN, 27.9879, 116.3574, 'Asia/Shanghai'],
  ['萍乡', 'Pingxiang', '江西', CN, 27.6229, 113.8546, 'Asia/Shanghai'],
  ['景德镇', 'Jingdezhen', '江西', CN, 29.2683, 117.1784, 'Asia/Shanghai'],
  ['新余', 'Xinyu', '江西', CN, 27.8174, 114.917, 'Asia/Shanghai'],
  ['鹰潭', 'Yingtan', '江西', CN, 28.2602, 117.0692, 'Asia/Shanghai'],

  // ── 山东 ──
  ['济南', 'Jinan', '山东', CN, 36.6512, 117.1201, 'Asia/Shanghai'],
  ['青岛', 'Qingdao', '山东', CN, 36.0671, 120.3826, 'Asia/Shanghai'],
  ['烟台', 'Yantai', '山东', CN, 37.4638, 121.4479, 'Asia/Shanghai'],
  ['潍坊', 'Weifang', '山东', CN, 36.7069, 119.1618, 'Asia/Shanghai'],
  ['临沂', 'Linyi', '山东', CN, 35.1045, 118.3564, 'Asia/Shanghai'],
  ['淄博', 'Zibo', '山东', CN, 36.8131, 118.0548, 'Asia/Shanghai'],
  ['济宁', 'Jining', '山东', CN, 35.4149, 116.5871, 'Asia/Shanghai'],
  ['泰安', 'Taian', '山东', CN, 36.1994, 117.0879, 'Asia/Shanghai'],
  ['威海', 'Weihai', '山东', CN, 37.5128, 122.1201, 'Asia/Shanghai'],
  ['德州', 'Dezhou', '山东', CN, 37.4355, 116.3593, 'Asia/Shanghai'],
  ['聊城', 'Liaocheng', '山东', CN, 36.457, 115.9855, 'Asia/Shanghai'],
  ['滨州', 'Binzhou', '山东', CN, 37.3835, 117.9707, 'Asia/Shanghai'],
  ['菏泽', 'Heze', '山东', CN, 35.2465, 115.4692, 'Asia/Shanghai'],
  ['枣庄', 'Zaozhuang', '山东', CN, 34.8107, 117.3238, 'Asia/Shanghai'],
  ['东营', 'Dongying', '山东', CN, 37.4348, 118.6747, 'Asia/Shanghai'],
  ['日照', 'Rizhao', '山东', CN, 35.4164, 119.5269, 'Asia/Shanghai'],

  // ── 河南 ──
  ['郑州', 'Zhengzhou', '河南', CN, 34.7466, 113.6254, 'Asia/Shanghai'],
  ['洛阳', 'Luoyang', '河南', CN, 34.6197, 112.454, 'Asia/Shanghai'],
  ['开封', 'Kaifeng', '河南', CN, 34.7972, 114.3072, 'Asia/Shanghai'],
  ['南阳', 'Nanyang', '河南', CN, 32.9909, 112.5283, 'Asia/Shanghai'],
  ['许昌', 'Xuchang', '河南', CN, 34.0357, 113.8463, 'Asia/Shanghai'],
  ['新乡', 'Xinxiang', '河南', CN, 35.3027, 113.9268, 'Asia/Shanghai'],
  ['安阳', 'Anyang', '河南', CN, 36.0976, 114.3924, 'Asia/Shanghai'],
  ['商丘', 'Shangqiu', '河南', CN, 34.4147, 115.6504, 'Asia/Shanghai'],
  ['平顶山', 'Pingdingshan', '河南', CN, 33.7663, 113.1926, 'Asia/Shanghai'],
  ['周口', 'Zhoukou', '河南', CN, 33.6244, 114.6978, 'Asia/Shanghai'],
  ['信阳', 'Xinyang', '河南', CN, 32.1231, 114.0753, 'Asia/Shanghai'],
  ['驻马店', 'Zhumadian', '河南', CN, 33.0114, 114.0222, 'Asia/Shanghai'],
  ['焦作', 'Jiaozuo', '河南', CN, 35.2159, 112.4442, 'Asia/Shanghai'],
  ['濮阳', 'Puyang', '河南', CN, 35.7621, 115.0292, 'Asia/Shanghai'],
  ['鹤壁', 'Hebi', '河南', CN, 35.7471, 114.2954, 'Asia/Shanghai'],
  ['漯河', 'Luohe', '河南', CN, 33.581, 114.0168, 'Asia/Shanghai'],
  ['三门峡', 'Sanmenxia', '河南', CN, 34.7728, 111.2003, 'Asia/Shanghai'],

  // ── 湖北 ──
  ['武汉', 'Wuhan', '湖北', CN, 30.5928, 114.3055, 'Asia/Shanghai'],
  ['宜昌', 'Yichang', '湖北', CN, 30.6919, 111.2865, 'Asia/Shanghai'],
  ['襄阳', 'Xiangyang', '湖北', CN, 32.009, 112.122, 'Asia/Shanghai'],
  ['荆州', 'Jingzhou', '湖北', CN, 30.3269, 112.241, 'Asia/Shanghai'],
  ['十堰', 'Shiyan', '湖北', CN, 32.6295, 110.798, 'Asia/Shanghai'],
  ['黄石', 'Huangshi', '湖北', CN, 30.1996, 115.0389, 'Asia/Shanghai'],
  ['孝感', 'Xiaogan', '湖北', CN, 30.9264, 113.9268, 'Asia/Shanghai'],
  ['荆门', 'Jingmen', '湖北', CN, 31.0354, 112.2043, 'Asia/Shanghai'],
  ['咸宁', 'Xianning', '湖北', CN, 29.8412, 114.3222, 'Asia/Shanghai'],
  ['随州', 'Suizhou', '湖北', CN, 31.6902, 113.3736, 'Asia/Shanghai'],
  ['恩施', 'Enshi', '湖北', CN, 30.2719, 109.488, 'Asia/Shanghai'],

  // ── 湖南 ──
  ['长沙', 'Changsha', '湖南', CN, 28.2282, 112.9388, 'Asia/Shanghai'],
  ['株洲', 'Zhuzhou', '湖南', CN, 27.8274, 113.134, 'Asia/Shanghai'],
  ['湘潭', 'Xiangtan', '湖南', CN, 27.8297, 112.9444, 'Asia/Shanghai'],
  ['衡阳', 'Hengyang', '湖南', CN, 26.8935, 112.5719, 'Asia/Shanghai'],
  ['邵阳', 'Shaoyang', '湖南', CN, 27.2389, 111.4678, 'Asia/Shanghai'],
  ['岳阳', 'Yueyang', '湖南', CN, 29.3573, 113.1289, 'Asia/Shanghai'],
  ['常德', 'Changde', '湖南', CN, 29.0318, 111.6987, 'Asia/Shanghai'],
  ['张家界', 'Zhangjiajie', '湖南', CN, 29.1274, 110.4791, 'Asia/Shanghai'],
  ['益阳', 'Yiyang', '湖南', CN, 28.5539, 112.3551, 'Asia/Shanghai'],
  ['郴州', 'Chenzhou', '湖南', CN, 25.7708, 113.0148, 'Asia/Shanghai'],
  ['怀化', 'Huaihua', '湖南', CN, 27.5698, 110.0016, 'Asia/Shanghai'],
  ['娄底', 'Loudi', '湖南', CN, 27.6981, 111.9945, 'Asia/Shanghai'],
  ['永州', 'Yongzhou', '湖南', CN, 26.4204, 111.6131, 'Asia/Shanghai'],

  // ── 贵州 ──
  ['贵阳', 'Guiyang', '贵州', CN, 26.647, 106.6302, 'Asia/Shanghai'],
  ['遵义', 'Zunyi', '贵州', CN, 27.7256, 106.9273, 'Asia/Shanghai'],
  ['安顺', 'Anshun', '贵州', CN, 26.2455, 105.9476, 'Asia/Shanghai'],
  ['毕节', 'Bijie', '贵州', CN, 27.2969, 105.2861, 'Asia/Shanghai'],
  ['铜仁', 'Tongren', '贵州', CN, 27.7183, 109.1921, 'Asia/Shanghai'],
  ['六盘水', 'Liupanshui', '贵州', CN, 26.592, 104.8329, 'Asia/Shanghai'],
  ['黔西南', 'Qianxinan', '贵州', CN, 25.09, 104.9033, 'Asia/Shanghai'],
  ['黔南', 'Qiannan', '贵州', CN, 26.2584, 107.5177, 'Asia/Shanghai'],

  // ── 云南 ──
  ['昆明', 'Kunming', '云南', CN, 25.0389, 102.7183, 'Asia/Shanghai'],
  ['曲靖', 'Qujing', '云南', CN, 25.4901, 103.7961, 'Asia/Shanghai'],
  ['玉溪', 'Yuxi', '云南', CN, 24.3504, 102.547, 'Asia/Shanghai'],
  ['保山', 'Baoshan', '云南', CN, 25.112, 99.1614, 'Asia/Shanghai'],
  ['丽江', 'Lijiang', '云南', CN, 26.8721, 100.2299, 'Asia/Shanghai'],
  ['普洱', 'Puer', '云南', CN, 22.7773, 100.9721, 'Asia/Shanghai'],
  ['临沧', 'Lincang', '云南', CN, 23.8864, 100.0929, 'Asia/Shanghai'],
  ['楚雄', 'Chuxiong', '云南', CN, 25.0329, 101.546, 'Asia/Shanghai'],
  ['红河', 'Honghe', '云南', CN, 23.3662, 103.384, 'Asia/Shanghai'],
  ['文山', 'Wenshan', '云南', CN, 23.3691, 104.244, 'Asia/Shanghai'],
  ['西双版纳', 'Xishuangbanna', '云南', CN, 22.0017, 100.7975, 'Asia/Shanghai'],
  ['大理', 'Dali', '云南', CN, 25.6065, 100.2676, 'Asia/Shanghai'],
  ['德宏', 'Dehong', '云南', CN, 24.4338, 98.5858, 'Asia/Shanghai'],
  ['怒江', 'Nujiang', '云南', CN, 25.85, 98.8974, 'Asia/Shanghai'],
  ['迪庆', 'Diqing', '云南', CN, 27.8269, 100.23, 'Asia/Shanghai'],

  // ── 四川 ──
  ['成都', 'Chengdu', '四川', CN, 30.5728, 104.0668, 'Asia/Shanghai'],
  ['绵阳', 'Mianyang', '四川', CN, 31.4679, 104.6796, 'Asia/Shanghai'],
  ['南充', 'Nanchong', '四川', CN, 30.8373, 106.1108, 'Asia/Shanghai'],
  ['宜宾', 'Yibin', '四川', CN, 28.7513, 104.6419, 'Asia/Shanghai'],
  ['德阳', 'Deyang', '四川', CN, 31.127, 104.3982, 'Asia/Shanghai'],
  ['乐山', 'Leshan', '四川', CN, 29.5521, 103.7657, 'Asia/Shanghai'],
  ['自贡', 'Zigong', '四川', CN, 29.339, 104.7784, 'Asia/Shanghai'],
  ['泸州', 'Luzhou', '四川', CN, 28.8717, 105.4433, 'Asia/Shanghai'],
  ['达州', 'Dazhou', '四川', CN, 31.2096, 107.468, 'Asia/Shanghai'],
  ['雅安', 'Yaan', '四川', CN, 29.9807, 103.0011, 'Asia/Shanghai'],
  ['广元', 'Guangyuan', '四川', CN, 32.4357, 105.8441, 'Asia/Shanghai'],
  ['遂宁', 'Suining', '四川', CN, 30.5333, 105.5931, 'Asia/Shanghai'],
  ['内江', 'Neijiang', '四川', CN, 29.5872, 105.0587, 'Asia/Shanghai'],
  ['攀枝花', 'Panzhihua', '四川', CN, 26.5823, 101.718, 'Asia/Shanghai'],
  ['凉山', 'Liangshan', '四川', CN, 27.8944, 102.265, 'Asia/Shanghai'],
  ['甘孜', 'Ganzi', '四川', CN, 30.05, 101.9639, 'Asia/Shanghai'],
  ['阿坝', 'Aba', '四川', CN, 31.899, 102.7166, 'Asia/Shanghai'],

  // ── 陕西 ──
  ['西安', 'Xian', '陕西', CN, 34.3416, 108.9398, 'Asia/Shanghai'],
  ['咸阳', 'Xianyang', '陕西', CN, 34.3296, 108.7093, 'Asia/Shanghai'],
  ['宝鸡', 'Baoji', '陕西', CN, 34.3614, 107.2367, 'Asia/Shanghai'],
  ['渭南', 'Weinan', '陕西', CN, 34.5026, 109.5077, 'Asia/Shanghai'],
  ['延安', 'Yanan', '陕西', CN, 36.5853, 109.4899, 'Asia/Shanghai'],
  ['汉中', 'Hanzhong', '陕西', CN, 33.0776, 107.0238, 'Asia/Shanghai'],
  ['榆林', 'Yulin', '陕西', CN, 38.2852, 109.7341, 'Asia/Shanghai'],
  ['安康', 'Ankang', '陕西', CN, 32.6903, 109.0294, 'Asia/Shanghai'],
  ['商洛', 'Shangluo', '陕西', CN, 33.8683, 109.9401, 'Asia/Shanghai'],
  ['铜川', 'Tongchuan', '陕西', CN, 35.0801, 109.0893, 'Asia/Shanghai'],

  // ── 甘肃 ──
  ['兰州', 'Lanzhou', '甘肃', CN, 36.0611, 103.8343, 'Asia/Shanghai'],
  ['天水', 'Tianshui', '甘肃', CN, 34.581, 105.7249, 'Asia/Shanghai'],
  ['白银', 'Baiyin', '甘肃', CN, 36.545, 104.1739, 'Asia/Shanghai'],
  ['酒泉', 'Jiuquan', '甘肃', CN, 39.7434, 98.4941, 'Asia/Shanghai'],
  ['张掖', 'Zhangye', '甘肃', CN, 38.9257, 100.4498, 'Asia/Shanghai'],
  ['武威', 'Wuwei', '甘肃', CN, 37.9282, 102.634, 'Asia/Shanghai'],
  ['定西', 'Dingxi', '甘肃', CN, 35.58, 104.626, 'Asia/Shanghai'],
  ['陇南', 'Longnan', '甘肃', CN, 33.3887, 104.9292, 'Asia/Shanghai'],
  ['平凉', 'Pingliang', '甘肃', CN, 35.5428, 106.6653, 'Asia/Shanghai'],
  ['庆阳', 'Qingyang', '甘肃', CN, 35.7092, 107.6382, 'Asia/Shanghai'],
  ['临夏', 'Linxia', '甘肃', CN, 35.599, 103.2106, 'Asia/Shanghai'],
  ['甘南', 'Gannan', '甘肃', CN, 34.9862, 102.911, 'Asia/Shanghai'],
  ['嘉峪关', 'Jiayuguan', '甘肃', CN, 39.7725, 98.2891, 'Asia/Shanghai'],
  ['金昌', 'Jinchang', '甘肃', CN, 38.514, 102.639, 'Asia/Shanghai'],

  // ── 青海 / 宁夏 ──
  ['西宁', 'Xining', '青海', CN, 36.6171, 101.7782, 'Asia/Shanghai'],
  ['海东', 'Haidong', '青海', CN, 36.5029, 102.1042, 'Asia/Shanghai'],
  ['海西', 'Haixi', '青海', CN, 37.37, 97.37, 'Asia/Shanghai'],
  ['银川', 'Yinchuan', '宁夏', CN, 38.4872, 106.2309, 'Asia/Shanghai'],
  ['石嘴山', 'Shizuishan', '宁夏', CN, 38.9841, 106.3761, 'Asia/Shanghai'],
  ['吴忠', 'Wuzhong', '宁夏', CN, 37.9976, 106.1988, 'Asia/Shanghai'],
  ['固原', 'Guyuan', '宁夏', CN, 36.0157, 106.2852, 'Asia/Shanghai'],
  ['中卫', 'Zhongwei', '宁夏', CN, 37.5149, 105.1896, 'Asia/Shanghai'],

  // ── 新疆 ──
  ['乌鲁木齐', 'Urumqi', '新疆', CN, 43.8256, 87.6168, 'Asia/Shanghai'],
  ['喀什', 'Kashgar', '新疆', CN, 39.4704, 75.9898, 'Asia/Shanghai'],
  ['伊宁', 'Yining', '新疆', CN, 43.9219, 81.3242, 'Asia/Shanghai'],
  ['昌吉', 'Changji', '新疆', CN, 44.0141, 87.3046, 'Asia/Shanghai'],
  ['克拉玛依', 'Karamay', '新疆', CN, 45.5817, 84.8887, 'Asia/Shanghai'],
  ['吐鲁番', 'Turpan', '新疆', CN, 42.9513, 89.1895, 'Asia/Shanghai'],
  ['哈密', 'Hami', '新疆', CN, 42.8189, 93.5152, 'Asia/Shanghai'],
  ['巴音郭楞', 'Bayingolin', '新疆', CN, 41.7642, 86.1503, 'Asia/Shanghai'],
  ['阿克苏', 'Aksu', '新疆', CN, 41.1683, 80.265, 'Asia/Shanghai'],
  ['和田', 'Hotan', '新疆', CN, 37.1107, 79.9278, 'Asia/Shanghai'],
  ['塔城', 'Tacheng', '新疆', CN, 46.7463, 82.9842, 'Asia/Shanghai'],
  ['阿勒泰', 'Altay', '新疆', CN, 47.8484, 88.1386, 'Asia/Shanghai'],
  ['克孜勒苏', 'Kizilsu', '新疆', CN, 39.3993, 75.9881, 'Asia/Shanghai'],
  ['博尔塔拉', 'Bortala', '新疆', CN, 44.9006, 82.8636, 'Asia/Shanghai'],

  // ── 西藏 ──
  ['拉萨', 'Lhasa', '西藏', CN, 29.652, 91.1721, 'Asia/Shanghai'],
  ['日喀则', 'Shigatse', '西藏', CN, 29.2679, 88.8807, 'Asia/Shanghai'],
  ['林芝', 'Nyingchi', '西藏', CN, 29.6488, 94.3624, 'Asia/Shanghai'],
  ['昌都', 'Qamdo', '西藏', CN, 31.1369, 97.1785, 'Asia/Shanghai'],
  ['那曲', 'Nagqu', '西藏', CN, 31.4696, 92.8327, 'Asia/Shanghai'],
  ['阿里', 'Ali', '西藏', CN, 32.9922, 80.1051, 'Asia/Shanghai'],
  ['山南', 'Shannan', '西藏', CN, 28.656, 91.6313, 'Asia/Shanghai'],

  // ── 山西 / 内蒙古 ──
  ['太原', 'Taiyuan', '山西', CN, 37.8706, 112.5489, 'Asia/Shanghai'],
  ['大同', 'Datong', '山西', CN, 40.0903, 113.3001, 'Asia/Shanghai'],
  ['运城', 'Yuncheng', '山西', CN, 35.0264, 111.0037, 'Asia/Shanghai'],
  ['临汾', 'Linfen', '山西', CN, 36.088, 111.519, 'Asia/Shanghai'],
  ['长治', 'Changzhi', '山西', CN, 36.1954, 113.1163, 'Asia/Shanghai'],
  ['晋城', 'Jincheng', '山西', CN, 35.49, 112.8513, 'Asia/Shanghai'],
  ['忻州', 'Xinzhou', '山西', CN, 38.4177, 112.7343, 'Asia/Shanghai'],
  ['吕梁', 'Lvliang', '山西', CN, 37.5177, 111.1342, 'Asia/Shanghai'],
  ['呼和浩特', 'Hohhot', '内蒙古', CN, 40.8426, 111.7492, 'Asia/Shanghai'],
  ['包头', 'Baotou', '内蒙古', CN, 40.6574, 109.8403, 'Asia/Shanghai'],
  ['鄂尔多斯', 'Ordos', '内蒙古', CN, 39.6086, 109.781, 'Asia/Shanghai'],
  ['赤峰', 'Chifeng', '内蒙古', CN, 42.2586, 118.888, 'Asia/Shanghai'],
  ['通辽', 'Tongliao', '内蒙古', CN, 43.6522, 122.2437, 'Asia/Shanghai'],

  // ── 河北 ──
  ['石家庄', 'Shijiazhuang', '河北', CN, 38.0428, 114.5149, 'Asia/Shanghai'],
  ['唐山', 'Tangshan', '河北', CN, 39.6304, 118.1804, 'Asia/Shanghai'],
  ['保定', 'Baoding', '河北', CN, 38.8671, 115.4845, 'Asia/Shanghai'],
  ['邯郸', 'Handan', '河北', CN, 36.6253, 114.5391, 'Asia/Shanghai'],
  ['秦皇岛', 'Qinhuangdao', '河北', CN, 39.9354, 119.6005, 'Asia/Shanghai'],
  ['邢台', 'Xingtai', '河北', CN, 37.0682, 114.5048, 'Asia/Shanghai'],
  ['张家口', 'Zhangjiakou', '河北', CN, 40.8242, 114.8875, 'Asia/Shanghai'],
  ['承德', 'Chengde', '河北', CN, 40.9515, 117.9634, 'Asia/Shanghai'],
  ['沧州', 'Cangzhou', '河北', CN, 38.3037, 116.8388, 'Asia/Shanghai'],
  ['廊坊', 'Langfang', '河北', CN, 39.5238, 116.703, 'Asia/Shanghai'],
  ['衡水', 'Hengshui', '河北', CN, 37.7392, 115.6659, 'Asia/Shanghai'],

  // ── 亚洲其他 ──
  ['东京', 'Tokyo', '东京', '日本', 35.6762, 139.6503, 'Asia/Tokyo'],
  ['大阪', 'Osaka', '大阪', '日本', 34.6937, 135.5023, 'Asia/Tokyo'],
  ['首尔', 'Seoul', '首尔', '韩国', 37.5665, 126.978, 'Asia/Seoul'],
  ['新加坡', 'Singapore', '新加坡', '新加坡', 1.3521, 103.8198, 'Asia/Singapore'],
  ['曼谷', 'Bangkok', '曼谷', '泰国', 13.7563, 100.5018, 'Asia/Bangkok'],
  ['吉隆坡', 'Kuala Lumpur', '吉隆坡', '马来西亚', 3.139, 101.6869, 'Asia/Kuala_Lumpur'],
  ['雅加达', 'Jakarta', '雅加达', '印尼', -6.2088, 106.8456, 'Asia/Jakarta'],
  ['马尼拉', 'Manila', '马尼拉', '菲律宾', 14.5995, 120.9842, 'Asia/Manila'],
  ['河内', 'Hanoi', '河内', '越南', 21.0278, 105.8342, 'Asia/Ho_Chi_Minh'],
  ['胡志明市', 'Ho Chi Minh City', '胡志明市', '越南', 10.8231, 106.6297, 'Asia/Ho_Chi_Minh'],
  ['金边', 'Phnom Penh', '金边', '柬埔寨', 11.5564, 104.9282, 'Asia/Phnom_Penh'],
  ['仰光', 'Yangon', '仰光', '缅甸', 16.8661, 96.1951, 'Asia/Yangon'],
  ['新德里', 'New Delhi', '德里', '印度', 28.6139, 77.209, 'Asia/Kolkata'],
  ['孟买', 'Mumbai', '马哈拉施特拉', '印度', 19.076, 72.8777, 'Asia/Kolkata'],
  ['班加罗尔', 'Bangalore', '卡纳塔克', '印度', 12.9716, 77.5946, 'Asia/Kolkata'],
  ['加尔各答', 'Kolkata', '西孟加拉', '印度', 22.5726, 88.3639, 'Asia/Kolkata'],
  ['海得拉巴', 'Hyderabad', '特伦甘纳纳', '印度', 17.385, 78.4867, 'Asia/Kolkata'],
  ['达卡', 'Dhaka', '达卡', '孟加拉国', 23.8103, 90.4125, 'Asia/Dhaka'],
  ['伊斯兰堡', 'Islamabad', '伊斯兰堡', '巴基斯坦', 33.6844, 73.0479, 'Asia/Karachi'],
  ['卡拉奇', 'Karachi', '信德', '巴基斯坦', 24.8607, 67.0011, 'Asia/Karachi'],
  ['科伦坡', 'Colombo', '西部', '斯里兰卡', 6.9271, 79.8612, 'Asia/Colombo'],
  ['迪拜', 'Dubai', '迪拜', '阿联酋', 25.2048, 55.2708, 'Asia/Dubai'],
  ['德黑兰', 'Tehran', '德黑兰', '伊朗', 35.6892, 51.389, 'Asia/Tehran'],
  ['耶路撒冷', 'Jerusalem', '耶路撒冷', '以色列', 31.7683, 35.2137, 'Asia/Jerusalem'],
  ['特拉维夫', 'Tel Aviv', '特拉维夫', '以色列', 32.0853, 34.7818, 'Asia/Jerusalem'],

  // ── 欧洲 ──
  ['莫斯科', 'Moscow', '莫斯科', '俄罗斯', 55.7558, 37.6173, 'Europe/Moscow'],
  ['圣彼得堡', 'Saint Petersburg', '圣彼得堡', '俄罗斯', 59.9311, 30.3609, 'Europe/Moscow'],
  ['伊斯坦布尔', 'Istanbul', '伊斯坦布尔', '土耳其', 41.0082, 28.9784, 'Europe/Istanbul'],
  ['安卡拉', 'Ankara', '安卡拉', '土耳其', 39.9334, 32.8597, 'Europe/Istanbul'],
  ['雅典', 'Athens', '阿提卡', '希腊', 37.9838, 23.7275, 'Europe/Athens'],
  ['柏林', 'Berlin', '柏林', '德国', 52.52, 13.405, 'Europe/Berlin'],
  ['慕尼黑', 'Munich', '巴伐利亚', '德国', 48.1351, 11.582, 'Europe/Berlin'],
  ['汉堡', 'Hamburg', '汉堡', '德国', 53.5511, 9.9937, 'Europe/Berlin'],
  ['法兰克福', 'Frankfurt', '黑森', '德国', 50.1109, 8.6821, 'Europe/Berlin'],
  ['科隆', 'Cologne', '北莱茵', '德国', 50.9375, 6.9603, 'Europe/Berlin'],
  ['巴黎', 'Paris', '法兰西岛', '法国', 48.8566, 2.3522, 'Europe/Paris'],
  ['马赛', 'Marseille', '普罗旺斯', '法国', 43.2965, 5.3698, 'Europe/Paris'],
  ['里昂', 'Lyon', '罗讷', '法国', 45.764, 4.8357, 'Europe/Paris'],
  ['伦敦', 'London', '英格兰', '英国', 51.5074, -0.1278, 'Europe/London'],
  ['曼彻斯特', 'Manchester', '英格兰', '英国', 53.4808, -2.2426, 'Europe/London'],
  ['爱丁堡', 'Edinburgh', '苏格兰', '英国', 55.9533, -3.1883, 'Europe/London'],
  ['都柏林', 'Dublin', '都柏林', '爱尔兰', 53.3498, -6.2603, 'Europe/Dublin'],
  ['马德里', 'Madrid', '马德里', '西班牙', 40.4168, -3.7038, 'Europe/Madrid'],
  ['巴塞罗那', 'Barcelona', '加泰罗尼亚', '西班牙', 41.3874, 2.1686, 'Europe/Madrid'],
  ['里斯本', 'Lisbon', '里斯本', '葡萄牙', 38.7223, -9.1393, 'Europe/Lisbon'],
  ['罗马', 'Rome', '拉齐奥', '意大利', 41.9028, 12.4964, 'Europe/Rome'],
  ['米兰', 'Milan', '伦巴第', '意大利', 45.4642, 9.19, 'Europe/Rome'],
  ['威尼斯', 'Venice', '威尼托', '意大利', 45.4408, 12.3155, 'Europe/Rome'],
  ['那不勒斯', 'Naples', '坎帕尼亚', '意大利', 40.8518, 14.2681, 'Europe/Rome'],
  ['阿姆斯特丹', 'Amsterdam', '北荷兰', '荷兰', 52.3676, 4.9041, 'Europe/Amsterdam'],
  ['布鲁塞尔', 'Brussels', '布鲁塞尔', '比利时', 50.8503, 4.3517, 'Europe/Brussels'],
  ['苏黎世', 'Zurich', '苏黎世', '瑞士', 47.3769, 8.5417, 'Europe/Zurich'],
  ['日内瓦', 'Geneva', '日内瓦', '瑞士', 46.2044, 6.1432, 'Europe/Zurich'],
  ['维也纳', 'Vienna', '维也纳', '奥地利', 48.2082, 16.3738, 'Europe/Vienna'],
  ['布拉格', 'Prague', '布拉格', '捷克', 50.0755, 14.4378, 'Europe/Prague'],
  ['华沙', 'Warsaw', '马佐夫舍', '波兰', 52.2297, 21.0122, 'Europe/Warsaw'],
  ['布达佩斯', 'Budapest', '布达佩斯', '匈牙利', 47.4979, 19.0402, 'Europe/Budapest'],
  ['哥本哈根', 'Copenhagen', '首都大区', '丹麦', 55.6761, 12.5683, 'Europe/Copenhagen'],
  ['奥斯陆', 'Oslo', '奥斯陆', '挪威', 59.9139, 10.7522, 'Europe/Oslo'],
  ['斯德哥尔摩', 'Stockholm', '斯德哥尔摩', '瑞典', 59.3293, 18.0686, 'Europe/Stockholm'],
  ['赫尔辛基', 'Helsinki', '芬兰', '芬兰', 60.1699, 24.9384, 'Europe/Helsinki'],
  ['雷克雅未克', 'Reykjavik', '首都区', '冰岛', 64.1466, -21.9426, 'Atlantic/Reykjavik'],

  // ── 美洲 / 非洲 / 大洋洲 ──
  ['纽约', 'New York', '纽约州', '美国', 40.7128, -74.006, 'America/New_York'],
  ['洛杉矶', 'Los Angeles', '加利福尼亚', '美国', 34.0522, -118.2437, 'America/Los_Angeles'],
  ['芝加哥', 'Chicago', '伊利诺伊', '美国', 41.8781, -87.6298, 'America/Chicago'],
  ['休斯顿', 'Houston', '得克萨斯', '美国', 29.7604, -95.3698, 'America/Chicago'],
  ['旧金山', 'San Francisco', '加利福尼亚', '美国', 37.7749, -122.4194, 'America/Los_Angeles'],
  ['西雅图', 'Seattle', '华盛顿州', '美国', 47.6062, -122.3321, 'America/Los_Angeles'],
  ['波士顿', 'Boston', '马萨诸塞', '美国', 42.3601, -71.0589, 'America/New_York'],
  ['华盛顿', 'Washington', '哥伦比亚特区', '美国', 38.9072, -77.0369, 'America/New_York'],
  ['迈阿密', 'Miami', '佛罗里达', '美国', 25.7617, -80.1918, 'America/New_York'],
  ['丹佛', 'Denver', '科罗拉多', '美国', 39.7392, -104.9903, 'America/Denver'],
  ['凤凰城', 'Phoenix', '亚利桑那', '美国', 33.4484, -112.074, 'America/Phoenix'],
  ['檀香山', 'Honolulu', '夏威夷', '美国', 21.3069, -157.8583, 'Pacific/Honolulu'],
  ['多伦多', 'Toronto', '安大略', '加拿大', 43.6532, -79.3832, 'America/Toronto'],
  ['温哥华', 'Vancouver', '不列颠哥伦比亚', '加拿大', 49.2827, -123.1207, 'America/Vancouver'],
  ['蒙特利尔', 'Montreal', '魁北克', '加拿大', 45.5019, -73.5674, 'America/Toronto'],
  ['墨西哥城', 'Mexico City', '墨西哥城', '墨西哥', 19.4326, -99.1332, 'America/Mexico_City'],
  ['圣保罗', 'Sao Paulo', '圣保罗州', '巴西', -23.5505, -46.6333, 'America/Sao_Paulo'],
  ['里约热内卢', 'Rio de Janeiro', '里约热内卢州', '巴西', -22.9068, -43.1729, 'America/Sao_Paulo'],
  ['布宜诺斯艾利斯', 'Buenos Aires', '布宜诺斯艾利斯', '阿根廷', -34.6037, -58.3816, 'America/Argentina/Buenos_Aires'],
  ['圣地亚哥', 'Santiago', '圣地亚哥', '智利', -33.4489, -70.6693, 'America/Santiago'],
  ['利马', 'Lima', '利马', '秘鲁', -12.0464, -77.0428, 'America/Lima'],
  ['开普敦', 'Cape Town', '西开普', '南非', -33.9249, 18.4241, 'Africa/Johannesburg'],
  ['约翰内斯堡', 'Johannesburg', '豪登', '南非', -26.2041, 28.0473, 'Africa/Johannesburg'],
  ['内罗毕', 'Nairobi', '内罗毕', '肯尼亚', -1.2921, 36.8219, 'Africa/Nairobi'],
  ['拉各斯', 'Lagos', '拉各斯', '尼日利亚', 6.5244, 3.3792, 'Africa/Lagos'],
  ['开罗', 'Cairo', '开罗', '埃及', 30.0444, 31.2357, 'Africa/Cairo'],
  ['悉尼', 'Sydney', '新南威尔士', '澳大利亚', -33.8688, 151.2093, 'Australia/Sydney'],
  ['墨尔本', 'Melbourne', '维多利亚', '澳大利亚', -37.8136, 144.9631, 'Australia/Melbourne'],
  ['布里斯班', 'Brisbane', '昆士兰', '澳大利亚', -27.4698, 153.0251, 'Australia/Brisbane'],
  ['珀斯', 'Perth', '西澳大利亚', '澳大利亚', -31.9505, 115.8605, 'Australia/Perth'],
  ['奥克兰', 'Auckland', '奥克兰', '新西兰', -36.8485, 174.7633, 'Pacific/Auckland'],
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** 省级行政区的拼音，用于同名城市的 id 消歧。 */
const PROVINCE_SLUG: Record<string, string> = {
  北京: 'beijing',
  上海: 'shanghai',
  天津: 'tianjin',
  重庆: 'chongqing',
  广东: 'guangdong',
  浙江: 'zhejiang',
  江苏: 'jiangsu',
  安徽: 'anhui',
  福建: 'fujian',
  江西: 'jiangxi',
  山东: 'shandong',
  河南: 'henan',
  湖北: 'hubei',
  湖南: 'hunan',
  贵州: 'guizhou',
  云南: 'yunnan',
  四川: 'sichuan',
  陕西: 'shaanxi',
  甘肃: 'gansu',
  青海: 'qinghai',
  宁夏: 'ningxia',
  新疆: 'xinjiang',
  西藏: 'xizang',
  山西: 'shanxi',
  内蒙古: 'neimenggu',
  河北: 'hebei',
  中国香港: 'hongkong',
  中国澳门: 'macau',
  中国台湾: 'taiwan',
};

/**
 * 生成唯一城市 id。
 *
 * 不同省份存在同名城市（台州 / 泰州、苏州 / 宿州、福州 / 抚州），
 * 它们的拼音相同，因此冲突时统一追加省份拼音，避免 id 指向错误的城市。
 */
function buildIds(rows: readonly CityTuple[]): string[] {
  const base = rows.map((row) => slugify(row[1]));
  const counts = new Map<string, number>();
  for (const id of base) counts.set(id, (counts.get(id) ?? 0) + 1);

  const used = new Set<string>();
  return base.map((id, index) => {
    if ((counts.get(id) ?? 0) === 1) {
      used.add(id);
      return id;
    }
    const province = PROVINCE_SLUG[rows[index][2]] ?? slugify(rows[index][2]);
    const candidate = province ? `${id}-${province}` : `${id}-${index}`;
    const unique = used.has(candidate) ? `${candidate}-${index}` : candidate;
    used.add(unique);
    return unique;
  });
}

const BUILD_IDS = buildIds(RAW);

/** 城市库。 */
export const CITIES: readonly City[] = RAW.map((row, index) => {
  const [name, nameEn, province, country, latitude, longitude, timezone] = row;
  return {
    id: BUILD_IDS[index],
    name,
    nameEn,
    province,
    country,
    latitude,
    longitude,
    timezone,
  };
});

const CITY_INDEX = new Map(CITIES.map((city) => [city.id, city]));

/**
 * 按 id 获取城市。
 *
 * 若传的是带省份后缀的 id 则精确匹配；
 * 若传的是基础拼音且唯一（例如 beijing），也能解析；
 * 若基础拼音对应多个同名城市（例如 suzhou），返回 undefined，由 searchCities 消歧。
 */
export function getCityById(id: string): City | undefined {
  const key = slugify(id);
  const exact = CITY_INDEX.get(key);
  if (exact) return exact;
  const candidates = CITIES.filter((city) => city.id === key || city.id.startsWith(`${key}-`));
  return candidates.length === 1 ? candidates[0] : undefined;
}

/**
 * 搜索城市：支持中文名、拼音与英文名，按匹配质量排序。
 */
export function searchCities(query: string, limit = 20): City[] {
  const q = query.trim().toLowerCase();
  if (!q) return CITIES.slice(0, limit);

  const scored: { city: City; score: number }[] = [];
  for (const city of CITIES) {
    const name = city.name.toLowerCase();
    const nameEn = city.nameEn.toLowerCase();
    let score = -1;
    if (name === q || nameEn === q) score = 100;
    else if (name.startsWith(q)) score = 90;
    else if (nameEn.startsWith(q)) score = 85;
    else if (name.includes(q)) score = 70;
    else if (nameEn.includes(q)) score = 60;
    else if (city.province.toLowerCase().includes(q)) score = 40;
    else if (city.country.toLowerCase().includes(q)) score = 30;
    if (score >= 0) scored.push({ city, score });
  }

  // 同分时先按名称长度（更短者更具体），再按英文名字典序，保证结果稳定可预期。
  scored.sort(
    (a, b) =>
      b.score - a.score ||
      a.city.nameEn.length - b.city.nameEn.length ||
      a.city.nameEn.localeCompare(b.city.nameEn),
  );
  return scored.slice(0, limit).map((item) => item.city);
}

/** 城市总数。 */
export const CITY_COUNT = CITIES.length;

/** 常用城市的预设 id，便于示例与默认值。 */
export const PRESET_CITY_IDS = {
  beijing: 'beijing',
  shanghai: 'shanghai',
  guangzhou: 'guangzhou',
  shenzhen: 'shenzhen',
  chengdu: 'chengdu',
  hangzhou: 'hangzhou',
  xian: 'xian',
  wuhan: 'wuhan',
  nanjing: 'nanjing',
  hongkong: 'hong-kong',
  tokyo: 'tokyo',
  london: 'london',
  newyork: 'new-york',
  losangeles: 'los-angeles',
  paris: 'paris',
  singapore: 'singapore',
} as const;
