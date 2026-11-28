// Original lesson content for Polyglot Talk. Edit freely or add more lessons.
// Each phrase: t = target language, r = romanization (optional), e = English
window.LANGS = {
  fr: {
    name: "French",
    flag: "🇫🇷",
    speech: "fr-FR",
    tutorName: "Camille",
    lessons: [
      {
        id: "fr-1", title: "Greetings", emoji: "👋",
        phrases: [
          { t: "Bonjour", e: "Hello" },
          { t: "Bonsoir", e: "Good evening" },
          { t: "Salut, ça va ?", e: "Hi, how's it going?" },
          { t: "Ça va très bien, merci", e: "I'm doing very well, thanks" },
          { t: "Au revoir", e: "Goodbye" },
          { t: "À demain", e: "See you tomorrow" }
        ],
        dialogue: [
          { who: "Camille", t: "Bonjour ! Comment vous appelez-vous ?", e: "Hello! What is your name?" },
          { who: "You", t: "Je m'appelle Alex. Et vous ?", e: "My name is Alex. And you?" },
          { who: "Camille", t: "Je m'appelle Camille. Enchantée !", e: "I'm Camille. Pleased to meet you!" },
          { who: "You", t: "Enchanté !", e: "Pleased to meet you!" }
        ]
      },
      {
        id: "fr-2", title: "At the café", emoji: "☕",
        phrases: [
          { t: "Un café, s'il vous plaît", e: "A coffee, please" },
          { t: "Je voudrais un croissant", e: "I would like a croissant" },
          { t: "Avez-vous de l'eau ?", e: "Do you have water?" },
          { t: "L'addition, s'il vous plaît", e: "The bill, please" },
          { t: "C'est combien ?", e: "How much is it?" },
          { t: "Merci beaucoup", e: "Thank you very much" }
        ],
        dialogue: [
          { who: "Waiter", t: "Bonjour, vous désirez ?", e: "Hello, what would you like?" },
          { who: "You", t: "Je voudrais un café, s'il vous plaît.", e: "I would like a coffee, please." },
          { who: "Waiter", t: "Voilà. Autre chose ?", e: "Here you go. Anything else?" },
          { who: "You", t: "Non, merci. C'est combien ?", e: "No, thanks. How much is it?" }
        ]
      },
      {
        id: "fr-3", title: "Getting around", emoji: "🧭",
        phrases: [
          { t: "Où est la gare ?", e: "Where is the train station?" },
          { t: "Tournez à gauche", e: "Turn left" },
          { t: "Tournez à droite", e: "Turn right" },
          { t: "Tout droit", e: "Straight ahead" },
          { t: "C'est loin d'ici ?", e: "Is it far from here?" },
          { t: "Je suis perdu", e: "I'm lost" }
        ],
        dialogue: [
          { who: "You", t: "Excusez-moi, où est la gare ?", e: "Excuse me, where is the station?" },
          { who: "Camille", t: "Allez tout droit, puis tournez à gauche.", e: "Go straight, then turn left." },
          { who: "You", t: "C'est loin d'ici ?", e: "Is it far from here?" },
          { who: "Camille", t: "Non, c'est à cinq minutes.", e: "No, it's five minutes away." }
        ]
      },
      {
        id: "fr-4", title: "About me", emoji: "🙋",
        phrases: [
          { t: "J'habite à Paris", e: "I live in Paris" },
          { t: "Je suis étudiant", e: "I am a student" },
          { t: "J'apprends le français", e: "I'm learning French" },
          { t: "Je parle un peu français", e: "I speak a little French" },
          { t: "Pouvez-vous répéter ?", e: "Can you repeat?" },
          { t: "Je ne comprends pas", e: "I don't understand" }
        ],
        dialogue: [
          { who: "Camille", t: "Vous parlez français ?", e: "Do you speak French?" },
          { who: "You", t: "Je parle un peu français.", e: "I speak a little French." },
          { who: "Camille", t: "C'est très bien ! Vous habitez où ?", e: "That's great! Where do you live?" },
          { who: "You", t: "J'habite à Montréal.", e: "I live in Montreal." }
        ]
      }
    ]
  },
  ru: {
    name: "Russian",
    flag: "🇷🇺",
    speech: "ru-RU",
    tutorName: "Anya",
    lessons: [
      {
        id: "ru-1", title: "Greetings", emoji: "👋",
        phrases: [
          { t: "Здравствуйте", r: "ZDRAHST-vuy-tye", e: "Hello (formal)" },
          { t: "Привет", r: "pree-VYET", e: "Hi (informal)" },
          { t: "Доброе утро", r: "DOH-bro-ye OO-tro", e: "Good morning" },
          { t: "Как дела?", r: "kak dee-LAH", e: "How are you?" },
          { t: "Хорошо, спасибо", r: "kha-ra-SHOH spa-SEE-ba", e: "Good, thank you" },
          { t: "До свидания", r: "da svee-DAH-nya", e: "Goodbye" }
        ],
        dialogue: [
          { who: "Anya", t: "Здравствуйте! Как вас зовут?", e: "Hello! What is your name?" },
          { who: "You", t: "Меня зовут Алекс. А вас?", e: "My name is Alex. And yours?" },
          { who: "Anya", t: "Меня зовут Аня. Очень приятно!", e: "My name is Anya. Nice to meet you!" },
          { who: "You", t: "Очень приятно!", e: "Nice to meet you!" }
        ]
      },
      {
        id: "ru-2", title: "At the café", emoji: "☕",
        phrases: [
          { t: "Один кофе, пожалуйста", r: "a-DEEN KOH-fye pa-ZHAH-lu-sta", e: "One coffee, please" },
          { t: "Я хочу чай", r: "ya kha-CHOO chai", e: "I want tea" },
          { t: "У вас есть вода?", r: "oo vas yest va-DAH", e: "Do you have water?" },
          { t: "Счёт, пожалуйста", r: "shchyot pa-ZHAH-lu-sta", e: "The bill, please" },
          { t: "Сколько это стоит?", r: "SKOHL-ka EH-ta STOH-eet", e: "How much does it cost?" },
          { t: "Большое спасибо", r: "bal-SHOH-ye spa-SEE-ba", e: "Thank you very much" }
        ],
        dialogue: [
          { who: "Waiter", t: "Добрый день! Что будете заказывать?", e: "Good day! What will you order?" },
          { who: "You", t: "Один кофе, пожалуйста.", e: "One coffee, please." },
          { who: "Waiter", t: "Что-нибудь ещё?", e: "Anything else?" },
          { who: "You", t: "Нет, спасибо. Сколько это стоит?", e: "No, thanks. How much is it?" }
        ]
      },
      {
        id: "ru-3", title: "Getting around", emoji: "🧭",
        phrases: [
          { t: "Где вокзал?", r: "gdye vak-ZAL", e: "Where is the train station?" },
          { t: "Поверните налево", r: "pa-vyer-NEE-tye na-LYEH-va", e: "Turn left" },
          { t: "Поверните направо", r: "pa-vyer-NEE-tye na-PRAH-va", e: "Turn right" },
          { t: "Прямо", r: "PRYAH-ma", e: "Straight ahead" },
          { t: "Это далеко?", r: "EH-ta da-lee-KOH", e: "Is it far?" },
          { t: "Я заблудился", r: "ya za-bloo-DEEL-sya", e: "I'm lost (male)" }
        ],
        dialogue: [
          { who: "You", t: "Извините, где вокзал?", e: "Excuse me, where is the station?" },
          { who: "Anya", t: "Идите прямо, потом налево.", e: "Go straight, then left." },
          { who: "You", t: "Это далеко?", e: "Is it far?" },
          { who: "Anya", t: "Нет, это пять минут.", e: "No, it's five minutes." }
        ]
      },
      {
        id: "ru-4", title: "About me", emoji: "🙋",
        phrases: [
          { t: "Я живу в Москве", r: "ya zhee-VOO v mas-KVYEH", e: "I live in Moscow" },
          { t: "Я студент", r: "ya stoo-DYENT", e: "I am a student" },
          { t: "Я учу русский язык", r: "ya oo-CHOO ROOS-kee ya-ZYK", e: "I'm learning Russian" },
          { t: "Я немного говорю по-русски", r: "ya nye-MNOH-ga ga-va-RYOO pa-ROOS-kee", e: "I speak a little Russian" },
          { t: "Повторите, пожалуйста", r: "pav-ta-REE-tye pa-ZHAH-lu-sta", e: "Please repeat" },
          { t: "Я не понимаю", r: "ya nye pa-nee-MAH-yu", e: "I don't understand" }
        ],
        dialogue: [
          { who: "Anya", t: "Вы говорите по-русски?", e: "Do you speak Russian?" },
          { who: "You", t: "Я немного говорю по-русски.", e: "I speak a little Russian." },
          { who: "Anya", t: "Отлично! Где вы живёте?", e: "Excellent! Where do you live?" },
          { who: "You", t: "Я живу в Монреале.", e: "I live in Montreal." }
        ]
      }
    ]
  }
};
