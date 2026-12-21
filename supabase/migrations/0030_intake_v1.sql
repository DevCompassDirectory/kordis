-- Version 1.0 of the entrepreneur intake (step 1.1, KORDIS-DOSSIER 5, TEKSTEN-APP-M1 4, ARCHITECTUUR 3.56).
-- The questions and answers come literally from DOSSIER 5; the explanation per question is the text
-- of TEKSTEN-APP-M1 4. Types: year, single, multiple. The source is DOSSIER itself: walking through the
-- OndernemersCheck is still open (DOSSIER 11.4). A version is never changed: a new one is a new row.

insert into intake_versions (version, questions, is_current, source_note, last_checked_at, published_at)
values ('1.0', '[
  {
    "key": "kvk_since",
    "question": {
      "nl": "Sinds wanneer sta je ingeschreven bij de KvK?"
    },
    "help": {
      "nl": "Hoe lang je al een onderneming hebt, zegt iets over je bestaan als ondernemer."
    },
    "type": "year"
  },
  {
    "key": "client_count",
    "question": {
      "nl": "Voor hoeveel verschillende opdrachtgevers heb je de afgelopen twaalf maanden gewerkt?"
    },
    "help": {
      "nl": "Een ondernemer werkt meestal voor meer dan een opdrachtgever."
    },
    "type": "single",
    "options": [
      {
        "value": "1",
        "label": {
          "nl": "1"
        }
      },
      {
        "value": "2_3",
        "label": {
          "nl": "2 tot 3"
        }
      },
      {
        "value": "4_6",
        "label": {
          "nl": "4 tot 6"
        }
      },
      {
        "value": "7_plus",
        "label": {
          "nl": "7 of meer"
        }
      }
    ]
  },
  {
    "key": "largest_client_share",
    "question": {
      "nl": "Welk deel van je omzet kwam van je grootste opdrachtgever?"
    },
    "help": {
      "nl": "Het gaat om de verhouding, niet om het bedrag. Je omzet vragen we niet."
    },
    "type": "single",
    "options": [
      {
        "value": "under_third",
        "label": {
          "nl": "minder dan een derde"
        }
      },
      {
        "value": "third_to_two_thirds",
        "label": {
          "nl": "een derde tot twee derde"
        }
      },
      {
        "value": "over_two_thirds",
        "label": {
          "nl": "meer dan twee derde"
        }
      }
    ]
  },
  {
    "key": "acquisition",
    "question": {
      "nl": "Hoe kom je aan je opdrachten?"
    },
    "help": {
      "nl": "Wie zelf werk zoekt, treedt naar buiten als ondernemer."
    },
    "type": "multiple",
    "options": [
      {
        "value": "own_network",
        "label": {
          "nl": "eigen netwerk"
        }
      },
      {
        "value": "website_social",
        "label": {
          "nl": "website of sociale media"
        }
      },
      {
        "value": "quotes",
        "label": {
          "nl": "offertes op aanvraag"
        }
      },
      {
        "value": "intermediaries",
        "label": {
          "nl": "via bemiddelaars"
        }
      },
      {
        "value": "other",
        "label": {
          "nl": "anders"
        }
      }
    ]
  },
  {
    "key": "declines_work",
    "question": {
      "nl": "Heb je het afgelopen jaar een opdracht geweigerd of kunnen weigeren?"
    },
    "help": {
      "nl": "Een ondernemer kiest zelf welk werk hij aanneemt."
    },
    "type": "single",
    "options": [
      {
        "value": "yes",
        "label": {
          "nl": "ja"
        }
      },
      {
        "value": "no",
        "label": {
          "nl": "nee"
        }
      }
    ]
  },
  {
    "key": "own_equipment",
    "question": {
      "nl": "Werk je met eigen gereedschap, materieel of beschermingsmiddelen?"
    },
    "help": {
      "nl": "Wie investeert in eigen spullen, loopt zelf risico."
    },
    "type": "single",
    "options": [
      {
        "value": "yes",
        "label": {
          "nl": "ja"
        }
      },
      {
        "value": "partly",
        "label": {
          "nl": "deels"
        }
      },
      {
        "value": "no",
        "label": {
          "nl": "nee"
        }
      }
    ]
  },
  {
    "key": "liability_insurance",
    "question": {
      "nl": "Heb je een aansprakelijkheidsverzekering voor je bedrijf?"
    },
    "help": {
      "nl": "De polis zelf zet je in je paspoort. Hier alleen ja of nee."
    },
    "type": "single",
    "options": [
      {
        "value": "yes",
        "label": {
          "nl": "ja"
        }
      },
      {
        "value": "no",
        "label": {
          "nl": "nee"
        }
      }
    ]
  },
  {
    "key": "own_terms",
    "question": {
      "nl": "Werk je met eigen offertes of eigen algemene voorwaarden?"
    },
    "help": {
      "nl": "Eigen voorwaarden horen bij een eigen onderneming."
    },
    "type": "single",
    "options": [
      {
        "value": "yes",
        "label": {
          "nl": "ja"
        }
      },
      {
        "value": "sometimes",
        "label": {
          "nl": "soms"
        }
      },
      {
        "value": "no",
        "label": {
          "nl": "nee"
        }
      }
    ]
  },
  {
    "key": "tax_treatment",
    "question": {
      "nl": "Hoe doe je aangifte inkomstenbelasting?"
    },
    "help": {
      "nl": "Dit zegt hoe de Belastingdienst je inkomen nu behandelt."
    },
    "type": "single",
    "options": [
      {
        "value": "business_profit",
        "label": {
          "nl": "als ondernemer met winst uit onderneming"
        }
      },
      {
        "value": "other_activities",
        "label": {
          "nl": "als resultaat uit overige werkzaamheden"
        }
      },
      {
        "value": "unknown",
        "label": {
          "nl": "weet ik niet"
        }
      }
    ]
  },
  {
    "key": "subcontracts",
    "question": {
      "nl": "Huur je zelf weleens anderen in voor je klussen?"
    },
    "help": {
      "nl": "Wie zelf mensen inhuurt, is ook opdrachtgever."
    },
    "type": "single",
    "options": [
      {
        "value": "yes",
        "label": {
          "nl": "ja"
        }
      },
      {
        "value": "no",
        "label": {
          "nl": "nee"
        }
      }
    ]
  }
]'::jsonb, true, 'KORDIS-DOSSIER 5, versie 0.4', '2026-12-19', now());
