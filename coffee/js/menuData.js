window.MENU_DATA = {
  "version": "1.5.0",
  "updatedAt": "2026-12-22",
  "defaultRecipientName": "咖啡小助手",
  "remoteMenuUrl": "",
  "optionPresets": {
    "temperature": {
      "key": "temperature",
      "label": "温度",
      "required": true,
      "choices": [
        {
          "id": "hot",
          "name": "热"
        },
        {
          "id": "less_hot",
          "name": "温热"
        },
        {
          "id": "iced",
          "name": "冰"
        },
        {
          "id": "less_ice",
          "name": "少冰"
        },
        {
          "id": "no_ice",
          "name": "去冰"
        }
      ]
    },
    "sugar": {
      "key": "sugar",
      "label": "糖度",
      "required": true,
      "choices": [
        {
          "id": "full",
          "name": "标准糖"
        },
        {
          "id": "half",
          "name": "半糖"
        },
        {
          "id": "less",
          "name": "少糖"
        },
        {
          "id": "none",
          "name": "无糖"
        }
      ]
    },
    "milk": {
      "key": "milk",
      "label": "奶底",
      "required": false,
      "choices": [
        {
          "id": "whole",
          "name": "全脂奶"
        },
        {
          "id": "oat",
          "name": "燕麦奶"
        },
        {
          "id": "soy",
          "name": "豆奶"
        },
        {
          "id": "skim",
          "name": "脱脂奶"
        },
        {
          "id": "none",
          "name": "无奶"
        }
      ]
    },
    "size": {
      "key": "size",
      "label": "杯型",
      "required": true,
      "choices": [
        {
          "id": "medium",
          "name": "中杯"
        },
        {
          "id": "large",
          "name": "大杯"
        },
        {
          "id": "xlarge",
          "name": "超大杯"
        }
      ]
    },
    "espresso": {
      "key": "espresso",
      "label": "浓缩",
      "required": false,
      "choices": [
        {
          "id": "single",
          "name": "单份"
        },
        {
          "id": "double",
          "name": "双份"
        },
        {
          "id": "extra",
          "name": "加浓"
        }
      ]
    }
  },
  "brands": [
    {
      "id": "starbucks",
      "name": "星巴克",
      "enName": "Starbucks",
      "slogan": "星享每一刻",
      "color": "#00704A",
      "accent": "#1E3932",
      "logo": "/coffee/StarBucks.jpg",
      "products": [
        {
          "id": "sb-01",
          "name": "馥芮白",
          "desc": "星巴克经典咖啡",
          "tag": "人气",
          "image": "/images/products/starbucks/sb-01.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-02",
          "name": "浓郁咖啡拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "tag": "人气",
          "image": "/images/products/starbucks/sb-02.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-03",
          "name": "焦糖玛奇朵",
          "desc": "星巴克经典咖啡",
          "image": "/images/products/starbucks/sb-03.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-04",
          "name": "香草风味拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-04.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-05",
          "name": "法式香草风味拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-05.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-06",
          "name": "榛果风味拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-06.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-07",
          "name": "百香果风味拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-07.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-08",
          "name": "莓莓风味拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-08.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-09",
          "name": "糯香斑斓风味拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-09.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-10",
          "name": "摩卡",
          "desc": "星巴克经典咖啡",
          "image": "/images/products/starbucks/sb-10.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-11",
          "name": "拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-11.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-12",
          "name": "卡布奇诺",
          "desc": "星巴克经典咖啡",
          "image": "/images/products/starbucks/sb-12.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-13",
          "name": "软酪拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-13.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-14",
          "name": "软酪美式",
          "desc": "清爽回甘的美式咖啡",
          "image": "/images/products/starbucks/sb-14.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-15",
          "name": "百香果风味美式",
          "desc": "清爽回甘的美式咖啡",
          "image": "/images/products/starbucks/sb-15.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-16",
          "name": "莓莓风味美式",
          "desc": "清爽回甘的美式咖啡",
          "image": "/images/products/starbucks/sb-16.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-17",
          "name": "海盐焦糖风味美式",
          "desc": "清爽回甘的美式咖啡",
          "image": "/images/products/starbucks/sb-17.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-18",
          "name": "糯香斑斓风味美式",
          "desc": "清爽回甘的美式咖啡",
          "image": "/images/products/starbucks/sb-18.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-19",
          "name": "美式咖啡",
          "desc": "清爽回甘的美式咖啡",
          "image": "/images/products/starbucks/sb-19.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-20",
          "name": "浓缩康保蓝",
          "desc": "浓郁浓缩咖啡",
          "image": "/images/products/starbucks/sb-20.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-21",
          "name": "浓缩玛奇朵",
          "desc": "星巴克经典咖啡",
          "image": "/images/products/starbucks/sb-21.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-22",
          "name": "浓缩咖啡",
          "desc": "浓郁浓缩咖啡",
          "image": "/images/products/starbucks/sb-22.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-23",
          "name": "高蛋白馥芮白",
          "desc": "星巴克经典咖啡",
          "image": "/images/products/starbucks/sb-23.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-24",
          "name": "高蛋白拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-24.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-25",
          "name": "香草风味高蛋白拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-25.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-26",
          "name": "海盐焦糖风味高蛋白拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-26.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-27",
          "name": "比利时黑巧拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-27.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-28",
          "name": "椰子丝绒燕麦拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-28.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-29",
          "name": "燕麦焦糖玛奇朵",
          "desc": "星巴克经典咖啡",
          "image": "/images/products/starbucks/sb-29.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-30",
          "name": "燕麦拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-30.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-31",
          "name": "巴旦木拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-31.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-32",
          "name": "榛果风味巴旦木拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-32.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-33",
          "name": "玫瑰20拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-33.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-34",
          "name": "玫瑰20美式",
          "desc": "清爽回甘的美式咖啡",
          "image": "/images/products/starbucks/sb-34.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-35",
          "name": "红茶鸳鸯",
          "desc": "星巴克咖啡",
          "image": "/images/products/starbucks/sb-35.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-36",
          "name": "抹茶鸳鸯",
          "desc": "星巴克咖啡",
          "image": "/images/products/starbucks/sb-36.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-37",
          "name": "海盐焦糖风味冰震浓缩",
          "desc": "浓郁浓缩咖啡",
          "image": "/images/products/starbucks/sb-37.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-38",
          "name": "法式香草风味冰震浓缩",
          "desc": "浓郁浓缩咖啡",
          "image": "/images/products/starbucks/sb-38.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-39",
          "name": "气致冷萃咖啡",
          "desc": "低温慢萃，口感顺滑",
          "image": "/images/products/starbucks/sb-39.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-40",
          "name": "法式香草风味绵云冷萃",
          "desc": "低温慢萃，口感顺滑",
          "image": "/images/products/starbucks/sb-40.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-41",
          "name": "冷萃冰咖啡",
          "desc": "低温慢萃，口感顺滑",
          "image": "/images/products/starbucks/sb-41.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-42",
          "name": "虹吸壶冲泡咖啡",
          "desc": "新鲜调制咖啡",
          "image": "/images/products/starbucks/sb-42.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-43",
          "name": "雅致手冲咖啡",
          "desc": "新鲜调制咖啡",
          "image": "/images/products/starbucks/sb-43.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-44",
          "name": "咖啡压滤壶冲泡咖啡",
          "desc": "新鲜调制咖啡",
          "image": "/images/products/starbucks/sb-44.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-45",
          "name": "经典手冲咖啡",
          "desc": "新鲜调制咖啡",
          "image": "/images/products/starbucks/sb-45.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-46",
          "name": "鲜萃滴滤咖啡",
          "desc": "新鲜调制咖啡",
          "image": "/images/products/starbucks/sb-46.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-47",
          "name": "星巴克密思朵咖啡",
          "desc": "新鲜调制咖啡",
          "image": "/images/products/starbucks/sb-47.jpg",
          "options": [
            "size",
            "temperature",
            "sugar"
          ]
        },
        {
          "id": "sb-48",
          "name": "新鲜滴滤咖啡",
          "desc": "新鲜调制咖啡",
          "image": "/images/products/starbucks/sb-48.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-49",
          "name": "浓小杯拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-49.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-50",
          "name": "椰香浓小杯拿铁",
          "desc": "丝滑牛奶与浓缩咖啡",
          "image": "/images/products/starbucks/sb-50.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-51",
          "name": "摩卡可可碎片星冰乐",
          "desc": "冰爽细腻的星冰乐",
          "image": "/images/products/starbucks/sb-51.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-52",
          "name": "摩卡星冰乐",
          "desc": "冰爽细腻的星冰乐",
          "image": "/images/products/starbucks/sb-52.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-53",
          "name": "焦糖咖啡星冰乐",
          "desc": "冰爽细腻的星冰乐",
          "image": "/images/products/starbucks/sb-53.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "sb-54",
          "name": "浓缩咖啡星冰乐",
          "desc": "冰爽细腻的星冰乐",
          "image": "/images/products/starbucks/sb-54.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "sb-55",
          "name": "榛果风味摩卡星冰乐",
          "desc": "冰爽细腻的星冰乐",
          "image": "/images/products/starbucks/sb-55.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        }
      ]
    },
    {
      "id": "luckin",
      "name": "瑞幸咖啡",
      "enName": "luckin coffee",
      "slogan": "专业咖啡新鲜式",
      "color": "#0022AB",
      "accent": "#1A3AFF",
      "logo": "/coffee/LuckinCoffee.jpg",
      "products": [
        {
          "id": "lk-01",
          "name": "巴拿拿拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-01.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-02",
          "name": "标准美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-02.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-03",
          "name": "茶会·朗姆欧蕾",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-03.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-04",
          "name": "茶会·浓欧蕾",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-04.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-05",
          "name": "橙C美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-05.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-06",
          "name": "冬至五养拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-06.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-07",
          "name": "高蛋白香蕉可可酸奶饮",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-07.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-08",
          "name": "海盐坚果美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-08.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-09",
          "name": "海盐坚果拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-09.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-10",
          "name": "黑糖珍珠泰奶",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-10.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-11",
          "name": "加浓美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-11.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-12",
          "name": "经典泰奶",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-12.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-13",
          "name": "可可黑巧拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-13.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-14",
          "name": "抹茶奶酪拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-14.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-15",
          "name": "茉莉花香拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-15.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-16",
          "name": "拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-16.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-17",
          "name": "柠C气泡美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-17.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-18",
          "name": "苹果C美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-18.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-19",
          "name": "轻椰茉莉拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-19.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-20",
          "name": "全冰黑巧美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-20.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-21",
          "name": "乳酸菌美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-21.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-22",
          "name": "生椰拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-22.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-23",
          "name": "生椰杨枝甘露",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-23.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-24",
          "name": "丝绒拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-24.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-25",
          "name": "泰奶鸳鸯拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-25.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-26",
          "name": "鲜萃轻轻茉莉",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-26.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-27",
          "name": "鲜切柠C美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-27.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-28",
          "name": "咸法酪泰奶",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-28.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-29",
          "name": "咸芝士豆乳拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-29.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-30",
          "name": "咸芝士豆乳鸳鸯拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-30.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-31",
          "name": "香蕉可可酸奶饮",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-31.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-32",
          "name": "小黄油美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-32.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-33",
          "name": "小黄油拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-33.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-34",
          "name": "小奶酪拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-34.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-35",
          "name": "柚C美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-35.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-36",
          "name": "云南深烘美式",
          "desc": "清爽美式",
          "image": "/images/products/luckin/lk-36.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "lk-37",
          "name": "云南深烘拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/luckin/lk-37.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-38",
          "name": "紫葡萄茉莉冰奶",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-38.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "lk-39",
          "name": "Hello苹果茉莉",
          "desc": "品牌人气饮品",
          "image": "/images/products/luckin/lk-39.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        }
      ]
    },
    {
      "id": "manner",
      "name": "Manner",
      "enName": "Manner Coffee",
      "slogan": "认真对待每一杯",
      "color": "#111111",
      "accent": "#000000",
      "logo": "/coffee/MannerCoffee.jpg",
      "products": [
        {
          "id": "mn-01",
          "name": "澳式白咖啡",
          "desc": "品牌人气饮品",
          "image": "/images/products/manner/mn-01.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-02",
          "name": "冰橙美式",
          "desc": "清爽美式",
          "image": "/images/products/manner/mn-02.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "mn-03",
          "name": "干姜美式",
          "desc": "清爽美式",
          "image": "/images/products/manner/mn-03.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "mn-04",
          "name": "桂花风味拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/manner/mn-04.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-05",
          "name": "黑糖燕麦拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/manner/mn-05.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-06",
          "name": "橘皮风味拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/manner/mn-06.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-07",
          "name": "卡布奇诺",
          "desc": "经典咖啡",
          "image": "/images/products/manner/mn-07.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-08",
          "name": "冷萃咖啡",
          "desc": "冷萃特调",
          "image": "/images/products/manner/mn-08.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "mn-09",
          "name": "绿野仙踪",
          "desc": "品牌人气饮品",
          "image": "/images/products/manner/mn-09.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-10",
          "name": "美式咖啡",
          "desc": "清爽美式",
          "image": "/images/products/manner/mn-10.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "mn-11",
          "name": "摩卡",
          "desc": "经典咖啡",
          "image": "/images/products/manner/mn-11.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-12",
          "name": "抹茶拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/manner/mn-12.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-13",
          "name": "拿铁咖啡",
          "desc": "丝滑拿铁",
          "image": "/images/products/manner/mn-13.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-14",
          "name": "浓缩咖啡",
          "desc": "品牌人气饮品",
          "image": "/images/products/manner/mn-14.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "mn-15",
          "name": "巧克力",
          "desc": "品牌人气饮品",
          "image": "/images/products/manner/mn-15.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-16",
          "name": "汤力美式",
          "desc": "清爽美式",
          "image": "/images/products/manner/mn-16.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "mn-17",
          "name": "燕麦桂花拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/manner/mn-17.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-18",
          "name": "燕麦拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/manner/mn-18.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "mn-19",
          "name": "Dirty",
          "desc": "冷萃特调",
          "image": "/images/products/manner/mn-19.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        }
      ]
    },
    {
      "id": "tims",
      "name": "Tims天好",
      "enName": "Tims",
      "slogan": "加式咖啡日常",
      "color": "#C8102E",
      "accent": "#8B0A1E",
      "logo": "/coffee/Tims.jpg",
      "products": [
        {
          "id": "tm-01",
          "name": "比利时巧克力",
          "desc": "品牌人气饮品",
          "image": "/images/products/tims/tm-01.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-02",
          "name": "冰美式",
          "desc": "清爽美式",
          "image": "/images/products/tims/tm-02.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "tm-03",
          "name": "冰拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-03.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-04",
          "name": "法式香草拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-04.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-05",
          "name": "枫糖肉桂拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-05.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-06",
          "name": "馥芮白",
          "desc": "经典咖啡",
          "image": "/images/products/tims/tm-06.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-07",
          "name": "海盐焦糖拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-07.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-08",
          "name": "焦糖玛奇朵",
          "desc": "经典咖啡",
          "image": "/images/products/tims/tm-08.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-09",
          "name": "卡布奇诺",
          "desc": "经典咖啡",
          "image": "/images/products/tims/tm-09.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-10",
          "name": "冷萃咖啡",
          "desc": "冷萃特调",
          "image": "/images/products/tims/tm-10.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "tm-11",
          "name": "荔枝生椰拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-11.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-12",
          "name": "美式咖啡",
          "desc": "清爽美式",
          "image": "/images/products/tims/tm-12.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "tm-13",
          "name": "摩卡",
          "desc": "经典咖啡",
          "image": "/images/products/tims/tm-13.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-14",
          "name": "抹茶拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-14.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-15",
          "name": "拿铁咖啡",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-15.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-16",
          "name": "西班牙拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-16.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-17",
          "name": "燕麦拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-17.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-18",
          "name": "榛果拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-18.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "tm-19",
          "name": "芝士三重奏拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/tims/tm-19.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        }
      ]
    },
    {
      "id": "cotti",
      "name": "库迪咖啡",
      "enName": "Cotti Coffee",
      "slogan": "好咖啡，不贵",
      "color": "#8C242C",
      "accent": "#6B1A20",
      "logo": "/coffee/CottiCoffee.jpg",
      "products": [
        {
          "id": "ct-01",
          "name": "宝石葡萄美式",
          "desc": "清爽美式",
          "image": "/images/products/cotti/ct-01.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ct-02",
          "name": "海盐焦糖陨石拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/cotti/ct-02.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-03",
          "name": "金奖深烘美式",
          "desc": "清爽美式",
          "image": "/images/products/cotti/ct-03.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ct-04",
          "name": "经典拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/cotti/ct-04.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-05",
          "name": "精萃澳白",
          "desc": "经典咖啡",
          "image": "/images/products/cotti/ct-05.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-06",
          "name": "卡布奇诺",
          "desc": "经典咖啡",
          "image": "/images/products/cotti/ct-06.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-07",
          "name": "茉莉拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/cotti/ct-07.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-08",
          "name": "潘帕斯蓝椰拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/cotti/ct-08.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-09",
          "name": "生酪拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/cotti/ct-09.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-10",
          "name": "生椰拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/cotti/ct-10.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-11",
          "name": "双椰拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/cotti/ct-11.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-12",
          "name": "西西里美式",
          "desc": "清爽美式",
          "image": "/images/products/cotti/ct-12.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ct-13",
          "name": "小黄油拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/cotti/ct-13.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-14",
          "name": "阳光青提美式",
          "desc": "清爽美式",
          "image": "/images/products/cotti/ct-14.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ct-15",
          "name": "杨枝甘露拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/cotti/ct-15.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ct-16",
          "name": "柚见美式",
          "desc": "清爽美式",
          "image": "/images/products/cotti/ct-16.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ct-17",
          "name": "月下金桂拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/cotti/ct-17.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        }
      ]
    },
    {
      "id": "arabica",
      "name": "% Arabica",
      "enName": "Arabica",
      "slogan": "源自京都的咖啡美学",
      "color": "#111111",
      "accent": "#000000",
      "logo": "/coffee/Arabica.jpg",
      "products": [
        {
          "id": "ar-01",
          "name": "白美式",
          "desc": "清爽美式",
          "image": "/images/products/arabica/ar-01.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ar-02",
          "name": "白摩卡",
          "desc": "经典咖啡",
          "image": "/images/products/arabica/ar-02.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ar-03",
          "name": "黑巧拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/arabica/ar-03.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ar-04",
          "name": "京都拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/arabica/ar-04.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ar-05",
          "name": "咖啡拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/arabica/ar-05.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ar-06",
          "name": "美式咖啡",
          "desc": "清爽美式",
          "image": "/images/products/arabica/ar-06.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ar-07",
          "name": "抹茶拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/arabica/ar-07.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ar-08",
          "name": "浓缩咖啡",
          "desc": "品牌人气饮品",
          "image": "/images/products/arabica/ar-08.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ar-09",
          "name": "浓缩玛奇朵",
          "desc": "经典咖啡",
          "image": "/images/products/arabica/ar-09.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ar-10",
          "name": "浓缩汤力",
          "desc": "品牌人气饮品",
          "image": "/images/products/arabica/ar-10.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ar-11",
          "name": "手冲Chemex",
          "desc": "品牌人气饮品",
          "image": "/images/products/arabica/ar-11.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ar-12",
          "name": "西班牙拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/arabica/ar-12.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ar-13",
          "name": "夏日美式",
          "desc": "清爽美式",
          "image": "/images/products/arabica/ar-13.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        }
      ]
    },
    {
      "id": "mstand",
      "name": "M Stand",
      "enName": "M Stand",
      "slogan": "都市精品咖啡",
      "color": "#111111",
      "accent": "#000000",
      "logo": "/coffee/MStand.jpg",
      "products": [
        {
          "id": "ms-01",
          "name": "澳白",
          "desc": "经典咖啡",
          "image": "/images/products/mstand/ms-01.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ms-02",
          "name": "冰摇黄杏美式",
          "desc": "清爽美式",
          "image": "/images/products/mstand/ms-02.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ms-03",
          "name": "冰摇香橙美式",
          "desc": "清爽美式",
          "image": "/images/products/mstand/ms-03.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ms-04",
          "name": "海盐芝士拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/mstand/ms-04.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ms-05",
          "name": "黑糖燕麦奶",
          "desc": "品牌人气饮品",
          "image": "/images/products/mstand/ms-05.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ms-06",
          "name": "卡布奇诺",
          "desc": "经典咖啡",
          "image": "/images/products/mstand/ms-06.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ms-07",
          "name": "冷萃",
          "desc": "冷萃特调",
          "image": "/images/products/mstand/ms-07.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ms-08",
          "name": "美式",
          "desc": "清爽美式",
          "image": "/images/products/mstand/ms-08.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ms-09",
          "name": "拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/mstand/ms-09.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ms-10",
          "name": "青麦草",
          "desc": "品牌人气饮品",
          "image": "/images/products/mstand/ms-10.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ms-11",
          "name": "生椰Dirty",
          "desc": "冷萃特调",
          "image": "/images/products/mstand/ms-11.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ms-12",
          "name": "太妃芝士奶咖",
          "desc": "品牌人气饮品",
          "image": "/images/products/mstand/ms-12.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ms-13",
          "name": "西柚气泡冰咖",
          "desc": "品牌人气饮品",
          "image": "/images/products/mstand/ms-13.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ms-14",
          "name": "鲜椰冰咖",
          "desc": "品牌人气饮品",
          "image": "/images/products/mstand/ms-14.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        },
        {
          "id": "ms-15",
          "name": "香烤坚果拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/mstand/ms-15.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ms-16",
          "name": "燕麦拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/mstand/ms-16.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ms-17",
          "name": "燕麦曲奇拿铁",
          "desc": "丝滑拿铁",
          "image": "/images/products/mstand/ms-17.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "milk",
            "espresso"
          ]
        },
        {
          "id": "ms-18",
          "name": "Dirty",
          "desc": "冷萃特调",
          "image": "/images/products/mstand/ms-18.jpg",
          "options": [
            "size",
            "temperature",
            "sugar",
            "espresso"
          ]
        }
      ]
    },
    {
      "id": "drunkbaker",
      "name": "Drunk Baker",
      "enName": "Drunk Baker",
      "slogan": "醉心烘焙",
      "color": "#2B1810",
      "accent": "#E8789A",
      "logo": "/coffee/DrunkBaker.jpg",
      "products": [
        {
          "id": "db-01",
          "name": "抹茶奶皮子冰牛奶压扁可颂",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 29,
          "image": "/images/products/drunkbaker/db-01.jpg",
          "options": []
        },
        {
          "id": "db-02",
          "name": "巧克力九重奏蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 46,
          "image": "/images/products/drunkbaker/db-02.jpg",
          "options": []
        },
        {
          "id": "db-03",
          "name": "米布丁奶皮子冰牛奶盐面包",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 22,
          "image": "/images/products/drunkbaker/db-03.jpg",
          "options": []
        },
        {
          "id": "db-04",
          "name": "草莓抹茶九重奏蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-04.jpg",
          "options": []
        },
        {
          "id": "db-05",
          "name": "蓝莓奶酪法棍",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 29,
          "image": "/images/products/drunkbaker/db-05.jpg",
          "options": []
        },
        {
          "id": "db-06",
          "name": "黑啤蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 46,
          "image": "/images/products/drunkbaker/db-06.jpg",
          "options": []
        },
        {
          "id": "db-07",
          "name": "黑生巧烤布蕾奶皮子贝果",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "招牌",
          "price": 46,
          "image": "/images/products/drunkbaker/db-07.jpg",
          "options": []
        },
        {
          "id": "db-08",
          "name": "九层榛子巧克力蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-08.jpg",
          "options": []
        },
        {
          "id": "db-09",
          "name": "开心果碱水结",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 20,
          "image": "/images/products/drunkbaker/db-09.jpg",
          "options": []
        },
        {
          "id": "db-10",
          "name": "草莓芝士蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-10.jpg",
          "options": []
        },
        {
          "id": "db-11",
          "name": "榛子巧克力盐面包",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 22,
          "image": "/images/products/drunkbaker/db-11.jpg",
          "options": []
        },
        {
          "id": "db-12",
          "name": "布蕾米布丁奶皮子冰牛奶压扁可颂",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 29,
          "image": "/images/products/drunkbaker/db-12.jpg",
          "options": []
        },
        {
          "id": "db-13",
          "name": "草莓黑生巧蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-13.jpg",
          "options": []
        },
        {
          "id": "db-14",
          "name": "草莓布蕾奶皮子贝果",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 34,
          "image": "/images/products/drunkbaker/db-14.jpg",
          "options": []
        },
        {
          "id": "db-15",
          "name": "草莓烤布蕾冰牛奶蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-15.jpg",
          "options": []
        },
        {
          "id": "db-16",
          "name": "草莓抹茶柚子布蕾生巧蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "新品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-16.jpg",
          "options": []
        },
        {
          "id": "db-17",
          "name": "十六层黑巧榛子薄脆奶皮子蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "人气",
          "price": 70,
          "image": "/images/products/drunkbaker/db-17.jpg",
          "options": []
        },
        {
          "id": "db-18",
          "name": "十六层黑巧草莓蓝莓薄脆奶皮子蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "人气",
          "price": 82,
          "image": "/images/products/drunkbaker/db-18.jpg",
          "options": []
        },
        {
          "id": "db-19",
          "name": "黑巧磅蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-19.jpg",
          "options": []
        },
        {
          "id": "db-20",
          "name": "猫猫草莓黑巧提拉米苏",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-20.jpg",
          "options": []
        },
        {
          "id": "db-21",
          "name": "狗狗巧克力屋布蕾可丽露卷",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-21.jpg",
          "options": []
        },
        {
          "id": "db-22",
          "name": "十二层抹茶生巧蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 70,
          "image": "/images/products/drunkbaker/db-22.jpg",
          "options": []
        },
        {
          "id": "db-23",
          "name": "十重蓝莓巧克力草莓冰牛奶蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-23.jpg",
          "options": []
        },
        {
          "id": "db-24",
          "name": "八重奏抹茶生巧草莓蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-24.jpg",
          "options": []
        },
        {
          "id": "db-25",
          "name": "十重黑生巧榛子蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 70,
          "image": "/images/products/drunkbaker/db-25.jpg",
          "options": []
        },
        {
          "id": "db-26",
          "name": "十二层奶皮子冰牛奶蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-26.jpg",
          "options": []
        },
        {
          "id": "db-27",
          "name": "草莓蓝莓奶皮子黄油薄脆麻薯蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-27.jpg",
          "options": []
        },
        {
          "id": "db-28",
          "name": "黄油薄脆蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-28.jpg",
          "options": []
        },
        {
          "id": "db-29",
          "name": "九层草莓树莓抹茶柚子蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 70,
          "image": "/images/products/drunkbaker/db-29.jpg",
          "options": []
        },
        {
          "id": "db-30",
          "name": "八颗草莓奶皮子冰牛奶蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-30.jpg",
          "options": []
        },
        {
          "id": "db-31",
          "name": "十二层蓝莓草莓奶皮子黑巧蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-31.jpg",
          "options": []
        },
        {
          "id": "db-32",
          "name": "九层黑巧提拉米苏撕拉蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-32.jpg",
          "options": []
        },
        {
          "id": "db-33",
          "name": "十二层伯爵茶奶皮子冰牛奶蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-33.jpg",
          "options": []
        },
        {
          "id": "db-34",
          "name": "十层黑生巧巴斯克蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-34.jpg",
          "options": []
        },
        {
          "id": "db-35",
          "name": "抹茶茉莉八重奏蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-35.jpg",
          "options": []
        },
        {
          "id": "db-36",
          "name": "九层抹茶蓝莓巧克力蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "人气",
          "price": 58,
          "image": "/images/products/drunkbaker/db-36.jpg",
          "options": []
        },
        {
          "id": "db-37",
          "name": "九层抹茶布朗尼蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-37.jpg",
          "options": []
        },
        {
          "id": "db-38",
          "name": "九层巧克力蛋糕",
          "desc": "Drunk Baker 招牌烘焙",
          "tag": "甜品",
          "price": 58,
          "image": "/images/products/drunkbaker/db-38.jpg",
          "options": []
        }
      ]
    }
  ]
};
