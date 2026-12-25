const projectDrafts = {
    "openStory": {
        "title": "OpenStory",
        "technologies": [
            "Python",
            "GTA SCM",
            "CLEO"
        ],
        "image": "assets/projects/OpenStory.png",
        "imageAlt": "OpenStory",
        "link": "https://github.com/manas123123/OpenStory",
        "description": "OpenStory is a GTA San Andreas mod that creates AI-generated missions while you play. A Python companion checks mission drafts and converts them into playable sequences. A custom GTA SCM and CLEO runtime handles mission markers, cutscenes, combat, and vehicle chases. After each mission, the game reports what happened so the campaign can adapt to your results."
    },
    "stockSprout": {
        "title": "StockSprout",
        "technologies": [
            "Java",
            "PostgreSQL",
            "React"
        ],
        "image": "assets/projects/StockSprout.png",
        "imageAlt": "StockSprout",
        "link": "https://github.com/manas123123/StockSprout",
        "description": "StockSprout is a full stack paper trading web application that allows users to simulate buying and selling stocks with virtual money, track real time  portfolio performance, analyze trading history, and practice investment strategies using live market data without any financial risk."
    },
    "jobo313": {
        "title": "Jobo",
        "technologies": [
            "Python",
            "Angular",
            "AWS Serverless Functions"
        ],
        "image": "assets/projects/Jobo.png",
        "imageAlt": "Jobo",
        "link": "https://github.com/manas123123/jobo313",
        "description": "Jobo is a full stack serverless job tracking web application built using a scalable event-driven architecture with AWS Lambda, API Gateway, DynamoDB, and EventBridge. It enables users to manage job applications, track statuses, and organize application data through a responsive Angular frontend."
    },
    "drac": {
        "title": "LOS-Prediction",
        "technologies": [
            "Python",
            "PyTorch",
            "NumPy",
            "Pandas"
        ],
        "image": "assets/projects/Drac.png",
        "imageAlt": "LOS-Prediction",
        "link": "https://github.com/manas123123/drac",
        "description": "A multimodal deep learning research project for predicting line of sight blockage in 6G vehicular networks by fusing visual and wireless data using CNN, ViT, Swin Transformer, Large Wireless Models (LWM), and GRU based temporal modeling."
    },
    "rayTracer": {
        "title": "Ray Tracer",
        "technologies": [
            "Java",
            "Object-Oriented-Programming"
        ],
        "image": "assets/projects/RayTracer.png",
        "imageAlt": "Ray Tracer",
        "link": "https://github.com/manas123123/RayTracer",
        "description": "I’m creating this raytracer in Java using object-oriented programming because I love working with algorithms and seeing them come to life. It renders 3D scenes with reflections by tracing rays of light, and I will be building a simulation of a black hole very soon."
    },
    "yu-document-generator": {
        "title": "DocGen",
        "technologies": [
            "Application"
        ],
        "image": "assets/projects/DocGen.png",
        "imageAlt": "DocGen",
        "link": "https://github.com/manas123123/YU-Document-Generator",
        "description": "Developed an automated document generator using Python, Pandas, and Win32 to create personalized Word files. Widely used at my current workplace as it ensures efficient processing, dynamic data replacement, and template integrity."
    },
    "flight-price-predictor": {
        "title": "Flight Price Predictor",
        "technologies": [
            "Machine Learning"
        ],
        "image": "assets/projects/FlightPricePredictor.png",
        "imageAlt": "Flight Price Predictor",
        "link": "https://github.com/manas123123/Flight-Price-Predictor",
        "description": "Achieved 81.2% Accuracy. Developed a flight price prediction model using Python. Used Pandas and NumPy for data preprocessing and analysis. Scikit-learn for implementing and tuning machine learning models to achieve correct price predictions."
    },
    "bingo-game-2.0": {
        "title": "Bingo Game 2.0",
        "technologies": [
            "Game"
        ],
        "image": "assets/projects/Bingo.png",
        "imageAlt": "Bingo Game 2.0",
        "link": "https://github.com/manas123123/Bingo-Game-2.0",
        "description": "Built a console based Bingo game in Java that I used to play with my friends growing up in school. The game has 3 different levels and fun mechanics. Implemented animations to improve user engagement and create a dynamic flow in the console."
    },
    "tic-tac-toe": {
        "title": "Tic Tac Toe",
        "technologies": [
            "Game"
        ],
        "image": "assets/projects/TicTacToe.png",
        "imageAlt": "Tic Tac Toe",
        "link": "https://manas123123.github.io/Tic-Tac-Toe/",
        "description": "Developed an interactive Tic Tac Toe game with a user-friendly interface using HTML and CSS. Implemented gameplay mechanics, including win detection, and game reset functionality using JavaScript."
    },
    "data-professional-survey-breakdown": {
        "title": "Survey Breakdown",
        "technologies": [
            "Data Analytics"
        ],
        "image": "assets/projects/SurveyBreakdown.png",
        "imageAlt": "Survey Breakdown",
        "link": "https://github.com/manas123123/Data-Professional-Survey-Breakdown",
        "description": "A Power BI dashboard analyzing survey data from data professionals, covering country distribution, salary by job title, age, work-life balance, salary satisfaction, career difficulty, and favorite programming languages."
    }
};

// Replace these entries with your own information and remove the placeholder flag to show them.
const sections = {
    experience: {
        type: "timeline",
        placeholder: true,
        items: [
            {
                role: "Role title",
                organization: "Organization name",
                dates: "Start date – End date",
                location: "City / Remote",
                description: "Add a short description of your responsibilities and the work you contributed.",
            },
            {
                role: "Previous role title",
                organization: "Organization name",
                dates: "Start date – End date",
                location: "City / Remote",
                description: "Summarize the focus of this role and the work you’d like to highlight.",
            },
        ],
    },
    education: {
        type: "timeline",
        placeholder: true,
        items: [
            {
                institution: "Institution name",
                degree: "Degree or program",
                dates: "Start date – End date",
                details: "Add relevant coursework, activities, or academic highlights.",
            },
        ],
    },
    research: {
        type: "timeline",
        placeholder: true,
        items: [],
    },
    openstory: { type: "projects", placeholder: true, items: [projectDrafts.openStory] },
    opencodex: { type: "projects", placeholder: true, items: [] },
    stocksprout: { type: "projects", placeholder: true, items: [projectDrafts.stockSprout] },
    raytracer: { type: "projects", placeholder: true, items: [projectDrafts.rayTracer] },
    projects: { type: "projects", placeholder: true, items: Object.values(projectDrafts) },
};
