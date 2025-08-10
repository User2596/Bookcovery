// Book seeding script
const mongoose = require('mongoose');
const config = require('../config');
const Book = require('../models/book');

const sampleBooks = [
    // Most Popular Books (5 saves, 3 reviews)
    {
        bookid: 'HP1',
        author: 'J.K. Rowling',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739161-M.jpg',
        name: "Harry Potter and the Philosopher's Stone",
        description: "The first book in the Harry Potter series following young Harry Potter as he discovers his magical heritage.",
        categories: ['Fantasy', 'Young Adult', 'Adventure'],
        ratings: [
            { username: 'Mia', useremail: 'mia@example.com', rating: 5, review: 'Absolutely magical! A perfect start to an incredible series.', created: new Date('2024-01-15') },
            { username: 'Jack', useremail: 'jack@example.com', rating: 5, review: 'Captivating from start to finish. Rowling created something special.', created: new Date('2024-02-05') },
            { username: 'Adam', useremail: 'adam@example.com', rating: 4, review: 'Great introduction to the wizarding world, though a bit simple.', created: new Date('2024-02-15') }
        ],
        savesCount: 5
    },
    {
        bookid: 'LOTR1',
        author: 'J.R.R. Tolkien',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739162-M.jpg',
        name: 'The Fellowship of the Ring',
        description: 'The first volume of The Lord of the Rings, beginning the epic quest to destroy the One Ring.',
        categories: ['Fantasy', 'Adventure', 'Classic'],
        ratings: [
            { username: 'John', useremail: 'john@example.com', rating: 5, review: 'Epic fantasy at its finest. Tolkien is a master storyteller.', created: new Date('2024-02-01') },
            { username: 'Tara', useremail: 'tara@example.com', rating: 5, review: 'Rich world-building and compelling characters.', created: new Date('2024-02-10') },
            { username: 'Henry', useremail: 'henry@example.com', rating: 4, review: 'Detailed but sometimes slow-paced. Worth the journey.', created: new Date('2024-02-20') }
        ],
        savesCount: 5
    },
    {
        bookid: 'DUNE1',
        author: 'Frank Herbert',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739163-M.jpg',
        name: 'Dune',
        description: 'A science fiction epic set on the desert planet Arrakis, following Paul Atreides.',
        categories: ['Science Fiction', 'Adventure', 'Politics'],
        ratings: [
            { username: 'Selena', useremail: 'selena@example.com', rating: 5, review: 'Complex and brilliant sci-fi masterpiece!', created: new Date('2024-01-10') },
            { username: 'Adam', useremail: 'adam@example.com', rating: 4, review: 'Dense but rewarding. Political intrigue done right.', created: new Date('2024-01-25') },
            { username: 'Jack', useremail: 'jack@example.com', rating: 5, review: 'Herbert created an incredible universe.', created: new Date('2024-03-01') }
        ],
        savesCount: 5
    },

    // Popular Books (3-4 saves, 2 reviews)
    {
        bookid: 'PRIDE1',
        author: 'Jane Austen',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739164-M.jpg',
        name: 'Pride and Prejudice',
        description: 'A romantic novel about Elizabeth Bennet and Mr. Darcy in Regency England.',
        categories: ['Romance', 'Classic', 'Drama'],
        ratings: [
            { username: 'Mia', useremail: 'mia@example.com', rating: 5, review: "Austen at her best! Couldn't put it down.", created: new Date('2024-01-20') },
            { username: 'Tara', useremail: 'tara@example.com', rating: 4, review: 'Witty dialogue and great character development.', created: new Date('2024-02-14') }
        ],
        savesCount: 4
    },
    {
        bookid: 'GATSBY1',
        author: 'F. Scott Fitzgerald',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739165-M.jpg',
        name: 'The Great Gatsby',
        description: 'A tale of the Jazz Age following the mysterious Jay Gatsby and his obsession with Daisy Buchanan.',
        categories: ['Classic', 'Drama', 'American Literature'],
        ratings: [
            { username: 'Henry', useremail: 'henry@example.com', rating: 4, review: 'Beautiful prose, though the characters are flawed.', created: new Date('2024-02-10') },
            { username: 'Selena', useremail: 'selena@example.com', rating: 3, review: 'Well-written but depressing themes.', created: new Date('2024-02-25') }
        ],
        savesCount: 3
    },
    {
        bookid: 'KILL1',
        author: 'Harper Lee',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739166-M.jpg',
        name: 'To Kill a Mockingbird',
        description: 'A powerful story of racial injustice and moral growth in the American South.',
        categories: ['Classic', 'Drama', 'Social Issues'],
        ratings: [
            { username: 'John', useremail: 'john@example.com', rating: 5, review: 'Important and moving. A must-read.', created: new Date('2024-01-30') },
            { username: 'Tara', useremail: 'tara@example.com', rating: 5, review: 'Powerful message delivered beautifully.', created: new Date('2024-03-05') }
        ],
        savesCount: 4
    },

    // Moderately Popular Books (1-3 saves, 1-2 reviews)  
    {
        bookid: 'ENDER1',
        author: 'Orson Scott Card',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739167-M.jpg',
        name: 'Ender\'s Game',
        description: 'A military science fiction novel about a brilliant child trained to fight an alien invasion.',
        categories: ['Science Fiction', 'Young Adult', 'Military'],
        ratings: [
            { username: 'Adam', useremail: 'adam@example.com', rating: 4, review: 'Thought-provoking and intense.', created: new Date('2024-02-12') }
        ],
        savesCount: 2
    },
    {
        bookid: 'CATCHER1',
        author: 'J.D. Salinger',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739168-M.jpg',
        name: 'The Catcher in the Rye',
        description: 'A coming-of-age story following Holden Caulfield through New York City.',
        categories: ['Classic', 'Young Adult', 'Drama'],
        ratings: [
            { username: 'Mia', useremail: 'mia@example.com', rating: 3, review: 'Interesting character study, though Holden can be annoying.', created: new Date('2024-01-18') },
            { username: 'Jack', useremail: 'jack@example.com', rating: 4, review: 'Captures teenage angst perfectly.', created: new Date('2024-02-28') }
        ],
        savesCount: 3
    },
    {
        bookid: 'BRAVE1',
        author: 'Aldous Huxley',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739169-M.jpg',
        name: 'Brave New World',
        description: 'A dystopian novel about a technologically advanced but emotionally sterile society.',
        categories: ['Science Fiction', 'Dystopian', 'Philosophy'],
        ratings: [
            { username: 'Selena', useremail: 'selena@example.com', rating: 4, review: 'Prescient and disturbing. Very relevant today.', created: new Date('2024-01-22') }
        ],
        savesCount: 1
    },
    {
        bookid: 'GONE1',
        author: 'Gillian Flynn',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739170-M.jpg',
        name: 'Gone Girl',
        description: 'A psychological thriller about a marriage gone terribly wrong.',
        categories: ['Thriller', 'Mystery', 'Psychological'],
        ratings: [
            { username: 'Henry', useremail: 'henry@example.com', rating: 4, review: 'Dark and twisted. Kept me guessing.', created: new Date('2024-02-08') },
            { username: 'Mia', useremail: 'mia@example.com', rating: 3, review: 'Well-written but very disturbing.', created: new Date('2024-02-18') }
        ],
        savesCount: 2
    },
    {
        bookid: 'GIRL1',
        author: 'Stieg Larsson',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739171-M.jpg',
        name: 'The Girl with the Dragon Tattoo',
        description: 'A crime thriller featuring investigative journalist Mikael Blomkvist and hacker Lisbeth Salander.',
        categories: ['Thriller', 'Crime', 'Mystery'],
        ratings: [
            { username: 'John', useremail: 'john@example.com', rating: 4, review: 'Gripping mystery with complex characters.', created: new Date('2024-01-28') }
        ],
        savesCount: 1
    },
    {
        bookid: 'HUNGER1',
        author: 'Suzanne Collins',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739172-M.jpg',
        name: 'The Hunger Games',
        description: 'A dystopian novel about a televised fight to the death among teenagers.',
        categories: ['Young Adult', 'Dystopian', 'Action'],
        ratings: [
            { username: 'Adam', useremail: 'adam@example.com', rating: 3, review: 'Good concept but can be brutal.', created: new Date('2024-02-22') },
            { username: 'Tara', useremail: 'tara@example.com', rating: 4, review: 'Intense and exciting. Great social commentary.', created: new Date('2024-02-03') }
        ],
        savesCount: 3
    },
    {
        bookid: 'JOURNEY1',
        author: 'Jules Verne',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739173-M.jpg',
        name: 'Journey to the Center of the Earth',
        description: 'An adventure novel about a geological expedition to the center of the Earth.',
        categories: ['Adventure', 'Science Fiction', 'Classic'],
        ratings: [
            { username: 'Jack', useremail: 'jack@example.com', rating: 4, review: 'Classic adventure that still holds up.', created: new Date('2024-01-12') }
        ],
        savesCount: 2
    },
    {
        bookid: 'SHERLOCK1',
        author: 'Arthur Conan Doyle',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739174-M.jpg',
        name: 'The Adventures of Sherlock Holmes',
        description: 'A collection of twelve detective stories featuring Sherlock Holmes.',
        categories: ['Mystery', 'Crime', 'Classic'],
        ratings: [
            { username: 'Selena', useremail: 'selena@example.com', rating: 4, review: 'Clever plots and great deduction.', created: new Date('2024-01-26') },
            { username: 'Henry', useremail: 'henry@example.com', rating: 5, review: 'Timeless detective stories. Holmes is iconic.', created: new Date('2024-01-05') }
        ],
        savesCount: 3
    },
    {
        bookid: 'NARNIA1',
        author: 'C.S. Lewis',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739175-M.jpg',
        name: 'The Lion, the Witch and the Wardrobe',
        description: 'Four children discover a magical world beyond the back of a wardrobe.',
        categories: ['Fantasy', 'Children', 'Adventure'],
        ratings: [
            { username: 'Mia', useremail: 'mia@example.com', rating: 5, review: 'Magical and timeless. Perfect for all ages.', created: new Date('2024-01-08') }
        ],
        savesCount: 3
    },
    {
        bookid: 'HOBBIT1',
        author: 'J.R.R. Tolkien',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739176-M.jpg',
        name: 'The Hobbit',
        description: 'Bilbo Baggins goes on an unexpected adventure with a group of dwarves.',
        categories: ['Fantasy', 'Adventure', 'Classic'],
        ratings: [
            { username: 'John', useremail: 'john@example.com', rating: 4, review: 'Charming prelude to LOTR. More accessible.', created: new Date('2024-02-16') },
            { username: 'Tara', useremail: 'tara@example.com', rating: 5, review: 'Delightful adventure story.', created: new Date('2024-03-02') }
        ],
        savesCount: 4
    },
    {
        bookid: 'HITCHHIKER1',
        author: 'Douglas Adams',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739177-M.jpg',
        name: 'The Hitchhiker\'s Guide to the Galaxy',
        description: 'A comedic science fiction series following Arthur Dent\'s adventures across the galaxy.',
        categories: ['Science Fiction', 'Comedy', 'Adventure'],
        ratings: [
            { username: 'Jack', useremail: 'jack@example.com', rating: 5, review: 'Hilarious and absurd. Pure genius.', created: new Date('2024-02-07') }
        ],
        savesCount: 3
    },
    {
        bookid: 'FAHRENHEIT1',
        author: 'Ray Bradbury',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739178-M.jpg',
        name: 'Fahrenheit 451',
        description: 'A dystopian novel about a society where books are banned and burned.',
        categories: ['Science Fiction', 'Dystopian', 'Classic'],
        ratings: [
            { username: 'Jack', useremail: 'jack@example.com', rating: 4, review: 'Prophetic vision of censorship.', created: new Date('2024-02-11') },
            { username: 'Selena', useremail: 'selena@example.com', rating: 4, review: 'Chilling and relevant. Important message.', created: new Date('2024-01-14') }
        ],
        savesCount: 2
    },
    {
        bookid: 'ORWELL1',
        author: 'George Orwell',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739179-M.jpg',
        name: '1984',
        description: 'A dystopian novel about totalitarian surveillance and control.',
        categories: ['Science Fiction', 'Dystopian', 'Political'],
        ratings: [
            { username: 'John', useremail: 'john@example.com', rating: 4, review: 'Disturbing but essential reading.', created: new Date('2024-02-26') },
            { username: 'Henry', useremail: 'henry@example.com', rating: 5, review: 'Terrifyingly relevant. Orwell was ahead of his time.', created: new Date('2024-01-19') }
        ],
        savesCount: 4
    },
    {
        bookid: 'ANIMAL1',
        author: 'George Orwell',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739180-M.jpg',
        name: 'Animal Farm',
        description: 'An allegorical novella about farm animals who rebel against their owner.',
        categories: ['Classic', 'Political', 'Allegory'],
        ratings: [
            { username: 'Tara', useremail: 'tara@example.com', rating: 4, review: 'Simple but powerful allegory.', created: new Date('2024-01-31') }
        ],
        savesCount: 1
    },

    // Less Popular Books (0-2 saves, 0-1 reviews)
    {
        bookid: 'MOCKINGBIRD2',
        author: 'Suzanne Collins',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739181-M.jpg',
        name: 'Catching Fire',
        description: 'The second book in The Hunger Games trilogy.',
        categories: ['Young Adult', 'Dystopian', 'Action'],
        ratings: [
            { username: 'Mia', useremail: 'mia@example.com', rating: 4, review: 'Great sequel. Builds on the first book well.', created: new Date('2024-02-19') }
        ],
        savesCount: 2
    },
    {
        bookid: 'TWILIGHT1',
        author: 'Stephenie Meyer',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739182-M.jpg',
        name: 'Twilight',
        description: 'A vampire romance between Bella Swan and Edward Cullen.',
        categories: ['Romance', 'Fantasy', 'Young Adult'],
        ratings: [
            { username: 'Tara', useremail: 'tara@example.com', rating: 3, review: 'Entertaining but not groundbreaking.', created: new Date('2024-02-04') }
        ],
        savesCount: 0
    },
    {
        bookid: 'DAVINCI1',
        author: 'Dan Brown',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739183-M.jpg',
        name: 'The Da Vinci Code',
        description: 'A mystery thriller involving religious history and conspiracy.',
        categories: ['Thriller', 'Mystery', 'Adventure'],
        ratings: [
            { username: 'Adam', useremail: 'adam@example.com', rating: 3, review: 'Fast-paced but historically questionable.', created: new Date('2024-02-13') }
        ],
        savesCount: 2
    },
    {
        bookid: 'FAULT1',
        author: 'John Green',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739184-M.jpg',
        name: 'The Fault in Our Stars',
        description: 'A love story between two teenagers who meet in a cancer support group.',
        categories: ['Young Adult', 'Romance', 'Drama'],
        ratings: [
            { username: 'Selena', useremail: 'selena@example.com', rating: 4, review: 'Heartbreaking and beautiful.', created: new Date('2024-01-27') },
            { username: 'Tara', useremail: 'tara@example.com', rating: 5, review: 'Emotional rollercoaster. So well written.', created: new Date('2024-03-08') }
        ],
        savesCount: 4
    },
    {
        bookid: 'MAZE1',
        author: 'James Dashner',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739185-M.jpg',
        name: 'The Maze Runner',
        description: 'A group of teenagers are trapped in a maze with no memory of the outside world.',
        categories: ['Young Adult', 'Science Fiction', 'Thriller'],
        ratings: [
            { username: 'Jack', useremail: 'jack@example.com', rating: 3, review: 'Intriguing concept but execution could be better.', created: new Date('2024-01-29') }
        ],
        savesCount: 1
    },
    {
        bookid: 'PERKS1',
        author: 'Stephen Chbosky',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739186-M.jpg',
        name: 'The Perks of Being a Wallflower',
        description: 'A coming-of-age story told through letters by a sensitive teenager.',
        categories: ['Young Adult', 'Drama', 'Coming-of-age'],
        ratings: [
            { username: 'Henry', useremail: 'henry@example.com', rating: 4, review: 'Honest and touching portrayal of adolescence.', created: new Date('2024-02-09') }
        ],
        savesCount: 2
    },
    {
        bookid: 'OUTSIDERS1',
        author: 'S.E. Hinton',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739187-M.jpg',
        name: 'The Outsiders',
        description: 'A story about the conflict between two rival groups, the Greasers and the Socs.',
        categories: ['Young Adult', 'Drama', 'Classic'],
        ratings: [
            { username: 'Adam', useremail: 'adam@example.com', rating: 3, review: 'Good but dated in some ways.', created: new Date('2024-02-24') },
            { username: 'John', useremail: 'john@example.com', rating: 4, review: 'Classic YA novel. Still relevant today.', created: new Date('2024-01-17') }
        ],
        savesCount: 2
    },
    {
        bookid: 'GIVER1',
        author: 'Lois Lowry',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739188-M.jpg',
        name: 'The Giver',
        description: 'A dystopian novel about a boy living in a seemingly perfect but colorless world.',
        categories: ['Young Adult', 'Dystopian', 'Science Fiction'],
        ratings: [
            { username: 'Mia', useremail: 'mia@example.com', rating: 4, review: 'Thought-provoking and haunting.', created: new Date('2024-01-11') }
        ],
        savesCount: 1
    },
    {
        bookid: 'ORIENT1',
        author: 'Agatha Christie',
        thumbnail: 'https://covers.openlibrary.org/b/id/8234422-M.jpg',
        name: 'Murder on the Orient Express',
        description: 'A classic murder mystery featuring detective Hercule Poirot solving a murder on the famous train.',
        categories: ['Mystery', 'Crime', 'Classic'],
        ratings: [],
        savesCount: 1
    },
    {
        bookid: 'KITE1',
        author: 'Khaled Hosseini',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739190-M.jpg',
        name: 'The Kite Runner',
        description: 'A story of friendship and redemption set against the backdrop of Afghanistan.',
        categories: ['Drama', 'Historical Fiction', 'Contemporary'],
        ratings: [
            { username: 'Tara', useremail: 'tara@example.com', rating: 4, review: 'Beautiful but heartbreaking story.', created: new Date('2024-03-03') },
            { username: 'Henry', useremail: 'henry@example.com', rating: 5, review: 'Powerful and emotionally devastating.', created: new Date('2024-02-06') }
        ],
        savesCount: 4
    },
    {
        bookid: 'LIFE1',
        author: 'Yann Martel',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739191-M.jpg',
        name: 'Life of Pi',
        description: 'A survival story about a boy stranded on a lifeboat with a Bengal tiger.',
        categories: ['Adventure', 'Drama', 'Philosophical'],
        ratings: [
            { username: 'Jack', useremail: 'jack@example.com', rating: 4, review: 'Imaginative and philosophical survival story.', created: new Date('2024-01-16') }
        ],
        savesCount: 1
    },
    {
        bookid: 'LOVELY1',
        author: 'Alice Sebold',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739192-M.jpg',
        name: 'The Lovely Bones',
        description: 'A girl watches from heaven as her family copes with her murder.',
        categories: ['Drama', 'Supernatural', 'Crime'],
        ratings: [],
        savesCount: 0
    },
    {
        bookid: 'MEMOIRS1',
        author: 'Arthur Golden',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739193-M.jpg',
        name: 'Memoirs of a Geisha',
        description: 'A historical novel about the life of a geisha in pre-war Japan.',
        categories: ['Historical Fiction', 'Drama', 'Romance'],
        ratings: [
            { username: 'Selena', useremail: 'selena@example.com', rating: 4, review: 'Beautiful and immersive historical fiction.', created: new Date('2024-02-01') },
            { username: 'Tara', useremail: 'tara@example.com', rating: 3, review: 'Interesting but culturally problematic.', created: new Date('2024-02-27') }
        ],
        savesCount: 2
    },
    {
        bookid: 'WATER1',
        author: 'Yaa Gyasi',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739194-M.jpg',
        name: 'Homegoing',
        description: 'A multi-generational saga tracing two branches of a family tree from Ghana to America.',
        categories: ['Historical Fiction', 'Drama', 'Literary Fiction'],
        ratings: [
            { username: 'John', useremail: 'john@example.com', rating: 5, review: 'Ambitious and powerful historical epic.', created: new Date('2024-01-25') }
        ],
        savesCount: 2
    },
    {
        bookid: 'EDUCATED1',
        author: 'Tara Westover',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739195-M.jpg',
        name: 'Educated',
        description: 'A memoir about a woman who grows up in a survivalist Mormon family and eventually gets a PhD from Cambridge.',
        categories: ['Memoir', 'Biography', 'Education'],
        ratings: [
            { username: 'Adam', useremail: 'adam@example.com', rating: 4, review: 'Compelling and well-written personal story.', created: new Date('2024-03-01') },
            { username: 'Henry', useremail: 'henry@example.com', rating: 5, review: 'Incredible memoir about the power of education.', created: new Date('2024-02-14') }
        ],
        savesCount: 4
    },
    {
        bookid: 'BECOMING1',
        author: 'Michelle Obama',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739196-M.jpg',
        name: 'Becoming',
        description: 'The memoir of former First Lady Michelle Obama.',
        categories: ['Memoir', 'Biography', 'Politics'],
        ratings: [
            { username: 'Mia', useremail: 'mia@example.com', rating: 4, review: 'Insightful look into life in the White House.', created: new Date('2024-03-06') },
            { username: 'Selena', useremail: 'selena@example.com', rating: 5, review: 'Inspiring and honest. Great storytelling.', created: new Date('2024-02-17') }
        ],
        savesCount: 3
    },
    {
        bookid: 'SAPIENS1',
        author: 'Yuval Noah Harari',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739197-M.jpg',
        name: 'Sapiens',
        description: 'A brief history of humankind from the Stone Age to the present.',
        categories: ['Non-fiction', 'History', 'Anthropology'],
        ratings: [
            { username: 'Jack', useremail: 'jack@example.com', rating: 4, review: 'Fascinating overview of human history.', created: new Date('2024-01-13') },
            { username: 'Adam', useremail: 'adam@example.com', rating: 5, review: 'Mind-blowing perspective on human development.', created: new Date('2024-01-30') }
        ],
        savesCount: 4
    },
    {
        bookid: 'QUIET1',
        author: 'Susan Cain',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739198-M.jpg',
        name: 'Quiet',
        description: 'A book about the power of introverts in a world that celebrates extroversion.',
        categories: ['Psychology', 'Self-Help', 'Non-fiction'],
        ratings: [
            { username: 'Henry', useremail: 'henry@example.com', rating: 4, review: 'Eye-opening book about introversion.', created: new Date('2024-01-21') }
        ],
        savesCount: 1
    },
    {
        bookid: 'ATOMIC1',
        author: 'James Clear',
        thumbnail: 'https://covers.openlibrary.org/b/id/8739199-M.jpg',
        name: 'Atomic Habits',
        description: 'A guide to building good habits and breaking bad ones.',
        categories: ['Self-Help', 'Psychology', 'Productivity'],
        ratings: [
            { username: 'John', useremail: 'john@example.com', rating: 4, review: 'Practical advice for habit formation.', created: new Date('2024-02-02') },
            { username: 'Tara', useremail: 'tara@example.com', rating: 3, review: 'Useful but not groundbreaking.', created: new Date('2024-02-23') }
        ],
        savesCount: 2
    },
    {
        bookid: 'FOUNDATION1',
        author: 'Isaac Asimov',
        thumbnail: 'https://covers.openlibrary.org/b/id/8234422-M.jpg',
        name: 'Foundation',
        description: 'The first book in Asimov\'s Foundation series about psychohistory and the fall of the Galactic Empire.',
        categories: ['Science Fiction', 'Classic', 'Space Opera'],
        ratings: [],
        savesCount: 1
    }
];

async function seedBooks() {
    try {
        await mongoose.connect(config.mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });

        // Clear existing books
        await Book.deleteMany({});
        console.log('Cleared existing books');

        // Insert sample books
        await Book.insertMany(sampleBooks);
        console.log(`✅ Seeded ${sampleBooks.length} books`);

    } catch (error) {
        console.error('❌ Error seeding books:', error);
        throw error;
    } finally {
        if (require.main === module) {
            mongoose.connection.close();
        }
    }
}

if (require.main === module) {
    seedBooks().then(() => {
        console.log('📚 Book seeding completed!');
        process.exit(0);
    }).catch((error) => {
        console.error('❌ Book seeding failed:', error);
        process.exit(1);
    });
}

module.exports = seedBooks;
