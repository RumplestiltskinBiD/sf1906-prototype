// Stage 6: fixed digital envelopes, compact in-district panels where feasible.
export const PLAYTEST_COMPOSITION = {
  "panels": [
    {
      "id": "presidio",
      "x": 538.133,
      "y": 231.413,
      "width": 90,
      "height": 46,
      "external": false,
      "anchor": [
        540.133,
        233.413
      ]
    },
    {
      "id": "pacific",
      "x": 828.773,
      "y": 277.573,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        821.773,
        292.573
      ]
    },
    {
      "id": "financial",
      "x": 1235.12,
      "y": 367.187,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        1224.12,
        359.187
      ]
    },
    {
      "id": "soma",
      "x": 1137.08,
      "y": 516.653,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        1162.08,
        532.653
      ]
    },
    {
      "id": "civic",
      "x": 987.013,
      "y": 397.893,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        987.013,
        424.893
      ]
    },
    {
      "id": "western",
      "x": 699.053,
      "y": 422.413,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        697.053,
        398.413
      ]
    },
    {
      "id": "innerrichmond",
      "x": 516.933,
      "y": 406.56,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        538.933,
        388.56
      ]
    },
    {
      "id": "outerrichmond",
      "x": 345.08,
      "y": 368.76,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        345.08,
        390.76
      ]
    },
    {
      "id": "haight",
      "x": 762.827,
      "y": 557.48,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        781.827,
        537.48
      ]
    },
    {
      "id": "sunset",
      "x": 291.653,
      "y": 732.427,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        346.653,
        731.427
      ]
    },
    {
      "id": "mission",
      "x": 990,
      "y": 674.293,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        989,
        672.293
      ]
    },
    {
      "id": "missionbay",
      "x": 1336.8,
      "y": 658.413,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        1346.8,
        660.413
      ]
    },
    {
      "id": "potrero",
      "x": 1332.533,
      "y": 794.333,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        1318.533,
        833.333
      ]
    },
    {
      "id": "noe",
      "x": 776.507,
      "y": 850.813,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        794.507,
        837.813
      ]
    },
    {
      "id": "bernal",
      "x": 1040.307,
      "y": 876.267,
      "width": 90,
      "height": 76,
      "external": false,
      "anchor": [
        991.307,
        874.267
      ]
    },
    {
      "id": "park",
      "x": 494.08,
      "y": 528.053,
      "width": 90,
      "height": 46,
      "external": false,
      "anchor": [
        495.08,
        529.053
      ]
    },
    {
      "id": "twinpeaks",
      "x": 570.4,
      "y": 818.08,
      "width": 90,
      "height": 46,
      "external": false,
      "anchor": [
        572.4,
        818.08
      ]
    },
    {
      "id": "marina",
      "x": 879,
      "y": 122,
      "width": 90,
      "height": 76,
      "external": true,
      "anchor": [
        879.027,
        199.427
      ]
    },
    {
      "id": "northbeach",
      "x": 1024,
      "y": 107,
      "width": 90,
      "height": 76,
      "external": true,
      "anchor": [
        1022.693,
        200.333
      ]
    },
    {
      "id": "chinatown",
      "x": 1179,
      "y": 162,
      "width": 90,
      "height": 76,
      "external": true,
      "anchor": [
        1115.4,
        276.693
      ]
    },
    {
      "id": "innersunset",
      "x": 409,
      "y": 907,
      "width": 90,
      "height": 76,
      "external": true,
      "anchor": [
        530.573,
        661.133
      ]
    }
  ],
  "nodes": [
    {
      "id": "Broadway",
      "districtId": "northbeach",
      "x": 1280,
      "y": 224,
      "box": {
        "x": 1231,
        "y": 195,
        "w": 98,
        "h": 81
      },
      "external": true,
      "anchor": [
        1022.693,
        200.333
      ]
    },
    {
      "id": "Pacific Mail",
      "districtId": "soma",
      "x": 1310,
      "y": 529,
      "box": {
        "x": 1261,
        "y": 500,
        "w": 98,
        "h": 81
      },
      "external": false,
      "anchor": [
        1162.08,
        532.653
      ]
    },
    {
      "id": "SP Railway",
      "districtId": "soma",
      "x": 1410,
      "y": 444,
      "box": {
        "x": 1361,
        "y": 415,
        "w": 98,
        "h": 81
      },
      "external": true,
      "anchor": [
        1162.08,
        532.653
      ]
    },
    {
      "id": "China Basin",
      "districtId": "missionbay",
      "x": 1440,
      "y": 539,
      "box": {
        "x": 1391,
        "y": 510,
        "w": 98,
        "h": 81
      },
      "external": true,
      "anchor": [
        1346.8,
        660.413
      ]
    },
    {
      "id": "Union Iron",
      "districtId": "potrero",
      "x": 1470,
      "y": 924,
      "box": {
        "x": 1421,
        "y": 895,
        "w": 98,
        "h": 81
      },
      "external": true,
      "anchor": [
        1318.533,
        833.333
      ]
    },
    {
      "id": "Quarry",
      "districtId": "noe",
      "x": 730,
      "y": 939,
      "box": {
        "x": 681,
        "y": 910,
        "w": 98,
        "h": 81
      },
      "external": true,
      "anchor": [
        794.507,
        837.813
      ]
    },
    {
      "id": "Engle",
      "districtId": "marina",
      "x": 780,
      "y": 109,
      "box": {
        "x": 731,
        "y": 80,
        "w": 98,
        "h": 81
      },
      "external": true,
      "anchor": [
        879.027,
        199.427
      ]
    },
    {
      "id": "Axford",
      "districtId": "mission",
      "x": 850,
      "y": 964,
      "box": {
        "x": 801,
        "y": 935,
        "w": 98,
        "h": 81
      },
      "external": true,
      "anchor": [
        989,
        672.293
      ]
    }
  ]
};
