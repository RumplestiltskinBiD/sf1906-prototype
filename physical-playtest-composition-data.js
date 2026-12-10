// Stage 6 fixed digital placement: conservative boxes, unchanged plot positions and E6.2 geometry.
export const PLAYTEST_COMPOSITION = {
  "panels": [
    {
      "id": "sunset",
      "x": 427.65,
      "y": 657.43,
      "width": 104,
      "height": 86,
      "external": false,
      "anchor": [
        419.65,
        667.43
      ]
    },
    {
      "id": "soma",
      "x": 1280.08,
      "y": 530.65,
      "width": 104,
      "height": 86,
      "external": false,
      "anchor": [
        1280.08,
        531.65
      ]
    },
    {
      "id": "mission",
      "x": 1026,
      "y": 667.29,
      "width": 104,
      "height": 86,
      "external": false,
      "anchor": [
        1028,
        669.29
      ]
    },
    {
      "id": "twinpeaks",
      "x": 576.4,
      "y": 815.08,
      "width": 96,
      "height": 46,
      "external": false,
      "anchor": [
        576.4,
        815.08
      ]
    },
    {
      "id": "presidio",
      "x": 544.13,
      "y": 236.41,
      "width": 96,
      "height": 46,
      "external": false,
      "anchor": [
        543.13,
        235.41
      ]
    },
    {
      "id": "park",
      "x": 564.08,
      "y": 529.05,
      "width": 96,
      "height": 46,
      "external": false,
      "anchor": [
        563.08,
        530.05
      ]
    },
    {
      "id": "northbeach",
      "x": 1022,
      "y": 101,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        1021.69,
        183.33
      ]
    },
    {
      "id": "marina",
      "x": 794,
      "y": 125,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        791.03,
        209.43
      ]
    },
    {
      "id": "pacific",
      "x": 902,
      "y": 107,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        826.77,
        272.57
      ]
    },
    {
      "id": "chinatown",
      "x": 1130,
      "y": 125,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        1037.4,
        287.69
      ]
    },
    {
      "id": "financial",
      "x": 1322,
      "y": 269,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        1253.12,
        342.19
      ]
    },
    {
      "id": "innerrichmond",
      "x": 350,
      "y": 233,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        484.93,
        361.56
      ]
    },
    {
      "id": "outerrichmond",
      "x": 242,
      "y": 275,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        363.08,
        363.76
      ]
    },
    {
      "id": "civic",
      "x": 1238,
      "y": 179,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        1010.01,
        392.89
      ]
    },
    {
      "id": "western",
      "x": 686,
      "y": 119,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        707.05,
        422.41
      ]
    },
    {
      "id": "haight",
      "x": 686,
      "y": 941,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        750.83,
        542.48
      ]
    },
    {
      "id": "innersunset",
      "x": 398,
      "y": 911,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        518.57,
        649.13
      ]
    },
    {
      "id": "missionbay",
      "x": 1472,
      "y": 641,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        1334.8,
        653.41
      ]
    },
    {
      "id": "noe",
      "x": 794,
      "y": 959,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        764.51,
        860.81
      ]
    },
    {
      "id": "bernal",
      "x": 1472,
      "y": 857,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        1048.31,
        886.27
      ]
    },
    {
      "id": "potrero",
      "x": 1478,
      "y": 947,
      "width": 104,
      "height": 86,
      "external": true,
      "anchor": [
        1355.53,
        909.33
      ]
    }
  ],
  "nodes": [
    {
      "id": "Broadway",
      "districtId": "northbeach",
      "x": 1198,
      "y": 420,
      "box": {
        "x": 1141,
        "y": 390,
        "w": 114,
        "h": 81
      }
    },
    {
      "id": "Pacific Mail",
      "districtId": "soma",
      "x": 1343,
      "y": 610,
      "box": {
        "x": 1286,
        "y": 580,
        "w": 114,
        "h": 81
      }
    },
    {
      "id": "SP Railway",
      "districtId": "soma",
      "x": 1383,
      "y": 430,
      "box": {
        "x": 1326,
        "y": 400,
        "w": 114,
        "h": 81
      }
    },
    {
      "id": "China Basin",
      "districtId": "missionbay",
      "x": 1393,
      "y": 525,
      "box": {
        "x": 1336,
        "y": 495,
        "w": 114,
        "h": 81
      }
    },
    {
      "id": "Union Iron",
      "districtId": "potrero",
      "x": 1358,
      "y": 920,
      "box": {
        "x": 1301,
        "y": 890,
        "w": 114,
        "h": 81
      }
    },
    {
      "id": "Quarry",
      "districtId": "noe",
      "x": 688,
      "y": 840,
      "box": {
        "x": 631,
        "y": 810,
        "w": 114,
        "h": 81
      }
    },
    {
      "id": "Engle",
      "districtId": "marina",
      "x": 748,
      "y": 215,
      "box": {
        "x": 691,
        "y": 185,
        "w": 114,
        "h": 81
      }
    },
    {
      "id": "Axford",
      "districtId": "mission",
      "x": 1053,
      "y": 745,
      "box": {
        "x": 996,
        "y": 715,
        "w": 114,
        "h": 81
      }
    }
  ]
};
