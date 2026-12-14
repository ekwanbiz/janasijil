// Dijana oleh tools/build-templates.py. Jangan ubah dengan tangan: ubah skrip itu dan jalankan semula.
export const COMMON_DEFAULTS = {
  "sekolah": "NAMA SEKOLAH ANDA",
  "ayat1": "Dengan ini disahkan bahawa",
  "ayat2": "telah menyertai",
  "program": "Nama Program 2026",
  "tarikh": "Tarikh Program",
  "ttd1_nama": "Nama Pengetua",
  "ttd1_jawatan": "Pengetua",
  "ttd2_nama": "Nama Penyelaras",
  "ttd2_jawatan": "Penyelaras Program"
};

export const DESIGNS = [
  {
    "id": "klasik-emas",
    "label": "Klasik Emas",
    "defaults": {
      "tajuk": "SIJIL PENGHARGAAN"
    },
    "landscape": {
      "file": "templates/klasik-emas.svg",
      "fields": {
        "nama": {
          "x": 0.1633,
          "y": 0.381,
          "w": 0.6734,
          "h": 0.0762,
          "font": "greatvibes",
          "size": 46,
          "bold": false,
          "upper": false,
          "color": "#3A2E14"
        },
        "ic": {
          "x": 0.3316,
          "y": 0.4881,
          "w": 0.3367,
          "h": 0.0429,
          "font": "lora",
          "size": 16,
          "color": "#3A2E14",
          "bold": false,
          "upper": false
        }
      }
    },
    "portrait": {
      "file": "templates/klasik-emas-menegak.svg",
      "fields": {
        "nama": {
          "x": 0.1095,
          "y": 0.4158,
          "w": 0.781,
          "h": 0.0539,
          "font": "greatvibes",
          "size": 41,
          "bold": false,
          "upper": false,
          "color": "#3A2E14"
        },
        "ic": {
          "x": 0.2857,
          "y": 0.4949,
          "w": 0.4286,
          "h": 0.0303,
          "font": "lora",
          "size": 16,
          "color": "#3A2E14",
          "bold": false,
          "upper": false
        }
      }
    }
  },
  {
    "id": "diraja-biru",
    "label": "Diraja Biru",
    "defaults": {
      "tajuk": "SIJIL PENGHARGAAN"
    },
    "landscape": {
      "file": "templates/diraja-biru.svg",
      "fields": {
        "nama": {
          "x": 0.1633,
          "y": 0.381,
          "w": 0.6734,
          "h": 0.0762,
          "font": "lora",
          "size": 34,
          "color": "#14213D",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.3316,
          "y": 0.4643,
          "w": 0.3367,
          "h": 0.0429,
          "font": "lora",
          "size": 16,
          "color": "#14213D",
          "bold": false,
          "upper": false
        }
      }
    },
    "portrait": {
      "file": "templates/diraja-biru-menegak.svg",
      "fields": {
        "nama": {
          "x": 0.1095,
          "y": 0.4158,
          "w": 0.781,
          "h": 0.0539,
          "font": "lora",
          "size": 31,
          "color": "#14213D",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.2857,
          "y": 0.4781,
          "w": 0.4286,
          "h": 0.0303,
          "font": "lora",
          "size": 16,
          "color": "#14213D",
          "bold": false,
          "upper": false
        }
      }
    }
  },
  {
    "id": "hijau-sekolah",
    "label": "Hijau Sekolah",
    "defaults": {
      "tajuk": "SIJIL PENYERTAAN"
    },
    "landscape": {
      "file": "templates/hijau-sekolah.svg",
      "fields": {
        "nama": {
          "x": 0.2394,
          "y": 0.381,
          "w": 0.6734,
          "h": 0.0762,
          "font": "montserrat",
          "size": 32,
          "color": "#14302B",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.4077,
          "y": 0.4643,
          "w": 0.3367,
          "h": 0.0429,
          "font": "montserrat",
          "size": 15,
          "color": "#14302B",
          "bold": false,
          "upper": false
        }
      }
    },
    "portrait": {
      "file": "templates/hijau-sekolah-menegak.svg",
      "fields": {
        "nama": {
          "x": 0.2243,
          "y": 0.4158,
          "w": 0.7048,
          "h": 0.0539,
          "font": "montserrat",
          "size": 29,
          "color": "#14302B",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.3624,
          "y": 0.4781,
          "w": 0.4286,
          "h": 0.0303,
          "font": "montserrat",
          "size": 15,
          "color": "#14302B",
          "bold": false,
          "upper": false
        }
      }
    }
  },
  {
    "id": "moden-minimal",
    "label": "Moden Minimal",
    "defaults": {
      "tajuk": "SIJIL PENYERTAAN"
    },
    "landscape": {
      "file": "templates/moden-minimal.svg",
      "fields": {
        "nama": {
          "x": 0.1633,
          "y": 0.381,
          "w": 0.6734,
          "h": 0.0762,
          "font": "montserrat",
          "size": 32,
          "color": "#1F2A28",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.3316,
          "y": 0.4643,
          "w": 0.3367,
          "h": 0.0429,
          "font": "montserrat",
          "size": 15,
          "color": "#1F2A28",
          "bold": false,
          "upper": false
        }
      }
    },
    "portrait": {
      "file": "templates/moden-minimal-menegak.svg",
      "fields": {
        "nama": {
          "x": 0.1095,
          "y": 0.4158,
          "w": 0.781,
          "h": 0.0539,
          "font": "montserrat",
          "size": 29,
          "color": "#1F2A28",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.2857,
          "y": 0.4781,
          "w": 0.4286,
          "h": 0.0303,
          "font": "montserrat",
          "size": 15,
          "color": "#1F2A28",
          "bold": false,
          "upper": false
        }
      }
    }
  },
  {
    "id": "ceria",
    "label": "Ceria Berwarna",
    "defaults": {
      "tajuk": "SIJIL PENCAPAIAN"
    },
    "landscape": {
      "file": "templates/ceria.svg",
      "fields": {
        "nama": {
          "x": 0.1633,
          "y": 0.381,
          "w": 0.6734,
          "h": 0.0762,
          "font": "montserrat",
          "size": 34,
          "color": "#1D4E89",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.3316,
          "y": 0.4643,
          "w": 0.3367,
          "h": 0.0429,
          "font": "montserrat",
          "size": 15,
          "color": "#1D3557",
          "bold": false,
          "upper": false
        }
      }
    },
    "portrait": {
      "file": "templates/ceria-menegak.svg",
      "fields": {
        "nama": {
          "x": 0.1095,
          "y": 0.4158,
          "w": 0.781,
          "h": 0.0539,
          "font": "montserrat",
          "size": 31,
          "color": "#1D4E89",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.2857,
          "y": 0.4781,
          "w": 0.4286,
          "h": 0.0303,
          "font": "montserrat",
          "size": 15,
          "color": "#1D3557",
          "bold": false,
          "upper": false
        }
      }
    }
  },
  {
    "id": "songket",
    "label": "Songket Diraja",
    "defaults": {
      "tajuk": "SIJIL PENGHARGAAN"
    },
    "landscape": {
      "file": "templates/songket.svg",
      "fields": {
        "nama": {
          "x": 0.1633,
          "y": 0.381,
          "w": 0.6734,
          "h": 0.0762,
          "font": "lora",
          "size": 34,
          "color": "#3B0A12",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.3316,
          "y": 0.4643,
          "w": 0.3367,
          "h": 0.0429,
          "font": "lora",
          "size": 16,
          "color": "#3B0A12",
          "bold": false,
          "upper": false
        }
      }
    },
    "portrait": {
      "file": "templates/songket-menegak.svg",
      "fields": {
        "nama": {
          "x": 0.1095,
          "y": 0.4158,
          "w": 0.781,
          "h": 0.0539,
          "font": "lora",
          "size": 31,
          "color": "#3B0A12",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.2857,
          "y": 0.4781,
          "w": 0.4286,
          "h": 0.0303,
          "font": "lora",
          "size": 16,
          "color": "#3B0A12",
          "bold": false,
          "upper": false
        }
      }
    }
  },
  {
    "id": "marun-reben",
    "label": "Marun Reben",
    "defaults": {
      "tajuk": "SIJIL KECEMERLANGAN"
    },
    "landscape": {
      "file": "templates/marun-reben.svg",
      "fields": {
        "nama": {
          "x": 0.1633,
          "y": 0.381,
          "w": 0.6734,
          "h": 0.0762,
          "font": "lora",
          "size": 34,
          "color": "#2E0D12",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.3316,
          "y": 0.4643,
          "w": 0.3367,
          "h": 0.0429,
          "font": "lora",
          "size": 16,
          "color": "#2E0D12",
          "bold": false,
          "upper": false
        }
      }
    },
    "portrait": {
      "file": "templates/marun-reben-menegak.svg",
      "fields": {
        "nama": {
          "x": 0.1095,
          "y": 0.4158,
          "w": 0.781,
          "h": 0.0539,
          "font": "lora",
          "size": 31,
          "color": "#2E0D12",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.2857,
          "y": 0.4781,
          "w": 0.4286,
          "h": 0.0303,
          "font": "lora",
          "size": 16,
          "color": "#2E0D12",
          "bold": false,
          "upper": false
        }
      }
    }
  },
  {
    "id": "sukan",
    "label": "Semangat Sukan",
    "defaults": {
      "tajuk": "SIJIL PENYERTAAN"
    },
    "landscape": {
      "file": "templates/sukan.svg",
      "fields": {
        "nama": {
          "x": 0.1633,
          "y": 0.381,
          "w": 0.6734,
          "h": 0.0762,
          "font": "montserrat",
          "size": 34,
          "color": "#13233F",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.3316,
          "y": 0.4643,
          "w": 0.3367,
          "h": 0.0429,
          "font": "montserrat",
          "size": 15,
          "color": "#13233F",
          "bold": false,
          "upper": false
        }
      }
    },
    "portrait": {
      "file": "templates/sukan-menegak.svg",
      "fields": {
        "nama": {
          "x": 0.1095,
          "y": 0.4158,
          "w": 0.781,
          "h": 0.0539,
          "font": "montserrat",
          "size": 31,
          "color": "#13233F",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.2857,
          "y": 0.4781,
          "w": 0.4286,
          "h": 0.0303,
          "font": "montserrat",
          "size": 15,
          "color": "#13233F",
          "bold": false,
          "upper": false
        }
      }
    }
  },
  {
    "id": "anugerah-laurel",
    "label": "Anugerah Laurel",
    "defaults": {
      "tajuk": "SIJIL ANUGERAH"
    },
    "landscape": {
      "file": "templates/anugerah-laurel.svg",
      "fields": {
        "nama": {
          "x": 0.1801,
          "y": 0.381,
          "w": 0.6397,
          "h": 0.0762,
          "font": "lora",
          "size": 34,
          "color": "#0F2A1A",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.3316,
          "y": 0.4643,
          "w": 0.3367,
          "h": 0.0429,
          "font": "lora",
          "size": 16,
          "color": "#0F2A1A",
          "bold": false,
          "upper": false
        }
      }
    },
    "portrait": {
      "file": "templates/anugerah-laurel-menegak.svg",
      "fields": {
        "nama": {
          "x": 0.1762,
          "y": 0.4158,
          "w": 0.6476,
          "h": 0.0539,
          "font": "lora",
          "size": 31,
          "color": "#0F2A1A",
          "bold": true,
          "upper": true
        },
        "ic": {
          "x": 0.2857,
          "y": 0.4781,
          "w": 0.4286,
          "h": 0.0303,
          "font": "lora",
          "size": 16,
          "color": "#0F2A1A",
          "bold": false,
          "upper": false
        }
      }
    }
  },
  {
    "id": "batik-lembut",
    "label": "Batik Lembut",
    "defaults": {
      "tajuk": "SIJIL PENGHARGAAN"
    },
    "landscape": {
      "file": "templates/batik-lembut.svg",
      "fields": {
        "nama": {
          "x": 0.1633,
          "y": 0.381,
          "w": 0.6734,
          "h": 0.0762,
          "font": "greatvibes",
          "size": 46,
          "bold": false,
          "upper": false,
          "color": "#1E3A40"
        },
        "ic": {
          "x": 0.3316,
          "y": 0.4881,
          "w": 0.3367,
          "h": 0.0429,
          "font": "lora",
          "size": 16,
          "color": "#1E3A40",
          "bold": false,
          "upper": false
        }
      }
    },
    "portrait": {
      "file": "templates/batik-lembut-menegak.svg",
      "fields": {
        "nama": {
          "x": 0.1095,
          "y": 0.4158,
          "w": 0.781,
          "h": 0.0539,
          "font": "greatvibes",
          "size": 41,
          "bold": false,
          "upper": false,
          "color": "#1E3A40"
        },
        "ic": {
          "x": 0.2857,
          "y": 0.4949,
          "w": 0.4286,
          "h": 0.0303,
          "font": "lora",
          "size": 16,
          "color": "#1E3A40",
          "bold": false,
          "upper": false
        }
      }
    }
  }
];
