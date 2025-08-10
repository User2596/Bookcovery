// User seeding script
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('../config');
const User = require('../models/user');

const demoUsers = [
    {
        name: 'Mia',
        email: 'mia@example.com',
        bio: 'Young adult fiction enthusiast who loves emotional stories and character development.',
        password: 'demo123',
        reviews: [
            {
                bookid: 'HP1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739161-M.jpg',
                name: "Harry Potter and the Philosopher's Stone",
                rating: 5,
                review: 'Absolutely magical! A perfect start to an incredible series.',
                created: new Date('2024-01-15')
            },
            {
                bookid: 'PRIDE1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739164-M.jpg',
                name: 'Pride and Prejudice',
                rating: 5,
                review: "Austen at her best! Couldn't put it down.",
                created: new Date('2024-01-20')
            },
            {
                bookid: 'CATCHER1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739168-M.jpg',
                name: 'The Catcher in the Rye',
                rating: 3,
                review: 'Interesting character study, though Holden can be annoying.',
                created: new Date('2024-01-18')
            },
            {
                bookid: 'GONE1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739170-M.jpg',
                name: 'Gone Girl',
                rating: 3,
                review: 'Well-written but very disturbing.',
                created: new Date('2024-02-18')
            },
            {
                bookid: 'NARNIA1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739175-M.jpg',
                name: 'The Lion, the Witch and the Wardrobe',
                rating: 5,
                review: 'Magical and timeless. Perfect for all ages.',
                created: new Date('2024-01-08')
            },
            {
                bookid: 'MOCKINGBIRD2',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739181-M.jpg',
                name: 'Catching Fire',
                rating: 4,
                review: 'Great sequel. Builds on the first book well.',
                created: new Date('2024-02-19')
            },
            {
                bookid: 'GIVER1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739188-M.jpg',
                name: 'The Giver',
                rating: 4,
                review: 'Thought-provoking and haunting.',
                created: new Date('2024-01-11')
            },
            {
                bookid: 'BECOMING1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739196-M.jpg',
                name: 'Becoming',
                rating: 4,
                review: 'Insightful look into life in the White House.',
                created: new Date('2024-03-06')
            }
        ],
        saved: [
            { bookid: 'HP1', thumbnail: 'https://covers.openlibrary.org/b/id/8739161-M.jpg', name: "Harry Potter and the Philosopher's Stone" },
            { bookid: 'PRIDE1', thumbnail: 'https://covers.openlibrary.org/b/id/8739164-M.jpg', name: 'Pride and Prejudice' },
            { bookid: 'NARNIA1', thumbnail: 'https://covers.openlibrary.org/b/id/8739175-M.jpg', name: 'The Lion, the Witch and the Wardrobe' },
            { bookid: 'FAULT1', thumbnail: 'https://covers.openlibrary.org/b/id/8739184-M.jpg', name: 'The Fault in Our Stars' },
            { bookid: 'BECOMING1', thumbnail: 'https://covers.openlibrary.org/b/id/8739196-M.jpg', name: 'Becoming' }
        ],
        friends: [
            {
                email: 'jack@example.com',
                friendSince: new Date('2023-08-15'),
                suggestedBooks: [
                    {
                        bookid: 'DUNE1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8234422-M.jpg',
                        name: 'Dune',
                        author: 'Frank Herbert'
                    }
                ]
            },
            {
                email: 'adam@example.com',
                friendSince: new Date('2023-09-02'),
                suggestedBooks: [
                    {
                        bookid: 'LOTR1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739162-M.jpg',
                        name: 'The Fellowship of the Ring',
                        author: 'J.R.R. Tolkien'
                    }
                ]
            },
            {
                email: 'tara@example.com',
                friendSince: new Date('2023-10-10'),
                suggestedBooks: [
                    {
                        bookid: 'LOTR1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739162-M.jpg',
                        name: 'The Fellowship of the Ring',
                        author: 'J.R.R. Tolkien'
                    }
                ]
            },
            {
                email: 'selena@example.com',
                friendSince: new Date('2023-07-20'),
                suggestedBooks: []
            }
        ]
    },
    {
        name: 'Jack',
        email: 'jack@example.com',
        bio: 'Science fiction and adventure lover with a passion for world-building and humor.',
        password: 'demo123',
        reviews: [
            {
                bookid: 'DUNE1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8234422-M.jpg',
                name: 'Dune',
                rating: 5,
                review: 'Complex and brilliant sci-fi masterpiece!',
                created: new Date('2024-01-10')
            },
            {
                bookid: 'HP1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739161-M.jpg',
                name: "Harry Potter and the Philosopher's Stone",
                rating: 4,
                review: 'Great start to the series, though a bit simple for my taste.',
                created: new Date('2024-02-05')
            },
            {
                bookid: 'LOTR1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739162-M.jpg',
                name: 'The Fellowship of the Ring',
                rating: 5,
                review: 'Epic fantasy at its finest. Tolkien is a master.',
                created: new Date('2024-01-03')
            },
            {
                bookid: 'FOUNDATION1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8234422-M.jpg',
                name: 'Foundation',
                rating: 5,
                review: 'Asimov\'s vision of the future is incredible.',
                created: new Date('2024-02-12')
            },
            {
                bookid: 'ENDER1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739191-M.jpg',
                name: "Ender's Game",
                rating: 4,
                review: 'Thought-provoking story about leadership and war.',
                created: new Date('2024-01-28')
            }
        ],
        saved: [
            { bookid: 'DUNE1', thumbnail: 'https://covers.openlibrary.org/b/id/8234422-M.jpg', name: 'Dune' },
            { bookid: 'LOTR1', thumbnail: 'https://covers.openlibrary.org/b/id/8739162-M.jpg', name: 'The Fellowship of the Ring' },
            { bookid: 'FOUNDATION1', thumbnail: 'https://covers.openlibrary.org/b/id/8234422-M.jpg', name: 'Foundation' },
            { bookid: 'ENDER1', thumbnail: 'https://covers.openlibrary.org/b/id/8739191-M.jpg', name: "Ender's Game" }
        ],
        friends: [
            {
                email: 'mia@example.com',
                friendSince: new Date('2023-08-15'),
                suggestedBooks: [
                    {
                        bookid: 'HP1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739161-M.jpg',
                        name: "Harry Potter and the Philosopher's Stone",
                        author: 'J.K. Rowling'
                    }
                ]
            },
            {
                email: 'henry@example.com',
                friendSince: new Date('2023-11-05'),
                suggestedBooks: [
                    {
                        bookid: 'SAPIENS1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739197-M.jpg',
                        name: 'Sapiens',
                        author: 'Yuval Noah Harari'
                    }
                ]
            }
        ]
    },
    {
        name: 'Adam',
        email: 'adam@example.com',
        bio: 'Classic literature and philosophy reader with deep analytical thinking.',
        password: 'demo123',
        reviews: [
            {
                bookid: 'PRIDE1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739164-M.jpg',
                name: 'Pride and Prejudice',
                rating: 4,
                review: 'Witty social commentary wrapped in romance.',
                created: new Date('2024-01-22')
            },
            {
                bookid: 'GATSBY1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739167-M.jpg',
                name: 'The Great Gatsby',
                rating: 5,
                review: 'Brilliant critique of the American Dream.',
                created: new Date('2024-02-01')
            },
            {
                bookid: 'ORWELL1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739179-M.jpg',
                name: '1984',
                rating: 5,
                review: 'Terrifyingly prophetic. More relevant than ever.',
                created: new Date('2024-01-15')
            },
            {
                bookid: 'MOCKINGBIRD1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739180-M.jpg',
                name: 'To Kill a Mockingbird',
                rating: 4,
                review: 'Important themes handled with grace and power.',
                created: new Date('2024-02-14')
            },
            {
                bookid: 'ANIMAL1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739176-M.jpg',
                name: 'Animal Farm',
                rating: 4,
                review: 'Simple story with profound political implications.',
                created: new Date('2024-02-28')
            }
        ],
        saved: [
            { bookid: 'GATSBY1', thumbnail: 'https://covers.openlibrary.org/b/id/8739167-M.jpg', name: 'The Great Gatsby' },
            { bookid: 'ORWELL1', thumbnail: 'https://covers.openlibrary.org/b/id/8739179-M.jpg', name: '1984' },
            { bookid: 'MOCKINGBIRD1', thumbnail: 'https://covers.openlibrary.org/b/id/8739180-M.jpg', name: 'To Kill a Mockingbird' }
        ],
        friends: [
            {
                email: 'mia@example.com',
                friendSince: new Date('2023-09-02'),
                suggestedBooks: [
                    {
                        bookid: 'NARNIA1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739175-M.jpg',
                        name: 'The Lion, the Witch and the Wardrobe',
                        author: 'C.S. Lewis'
                    }
                ]
            },
            {
                email: 'john@example.com',
                friendSince: new Date('2023-12-01'),
                suggestedBooks: [
                    {
                        bookid: 'GONE1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739170-M.jpg',
                        name: 'Gone Girl',
                        author: 'Gillian Flynn'
                    }
                ]
            }
        ]
    },
    {
        name: 'John',
        email: 'john@example.com',
        bio: 'Mystery and thriller aficionado with a keen eye for plot twists.',
        password: 'demo123',
        reviews: [
            {
                bookid: 'GONE1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739170-M.jpg',
                name: 'Gone Girl',
                rating: 5,
                review: 'Mind-bending thriller with unreliable narrators.',
                created: new Date('2024-02-18')
            },
            {
                bookid: 'ORIENT1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8234422-M.jpg',
                name: 'Murder on the Orient Express',
                rating: 4,
                review: 'Classic mystery with a great twist.',
                created: new Date('2024-01-14')
            },
            {
                bookid: 'SHERLOCK1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739174-M.jpg',
                name: 'The Adventures of Sherlock Holmes',
                rating: 5,
                review: 'Masterful detective stories. Holmes is brilliant!',
                created: new Date('2024-01-25')
            },
            {
                bookid: 'KITE1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739190-M.jpg',
                name: 'The Kite Runner',
                rating: 4,
                review: 'Powerful story of friendship and redemption.',
                created: new Date('2024-02-22')
            }
        ],
        saved: [
            { bookid: 'GONE1', thumbnail: 'https://covers.openlibrary.org/b/id/8739170-M.jpg', name: 'Gone Girl' },
            { bookid: 'SHERLOCK1', thumbnail: 'https://covers.openlibrary.org/b/id/8739174-M.jpg', name: 'The Adventures of Sherlock Holmes' },
            { bookid: 'ORIENT1', thumbnail: 'https://covers.openlibrary.org/b/id/8234422-M.jpg', name: 'Murder on the Orient Express' }
        ],
        friends: [
            {
                email: 'adam@example.com',
                friendSince: new Date('2023-12-01'),
                suggestedBooks: [
                    {
                        bookid: 'ORWELL1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739179-M.jpg',
                        name: '1984',
                        author: 'George Orwell'
                    }
                ]
            },
            {
                email: 'tara@example.com',
                friendSince: new Date('2023-10-15'),
                suggestedBooks: [
                    {
                        bookid: 'KITE1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739190-M.jpg',
                        name: 'The Kite Runner',
                        author: 'Khaled Hosseini'
                    }
                ]
            }
        ]
    },
    {
        name: 'Tara',
        email: 'tara@example.com',
        bio: 'Contemporary fiction and memoir reader who values authentic storytelling.',
        password: 'demo123',
        reviews: [
            {
                bookid: 'FAULT1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739184-M.jpg',
                name: 'The Fault in Our Stars',
                rating: 4,
                review: 'Heartbreaking but beautiful love story.',
                created: new Date('2024-01-16')
            },
            {
                bookid: 'KITE1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739190-M.jpg',
                name: 'The Kite Runner',
                rating: 5,
                review: 'Emotionally devastating and beautifully written.',
                created: new Date('2024-02-22')
            },
            {
                bookid: 'EDUCATED1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739195-M.jpg',
                name: 'Educated',
                rating: 5,
                review: 'Incredible memoir about the power of education.',
                created: new Date('2024-03-01')
            },
            {
                bookid: 'BECOMING1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739196-M.jpg',
                name: 'Becoming',
                rating: 4,
                review: 'Inspiring and honest account of life in politics.',
                created: new Date('2024-03-06')
            }
        ],
        saved: [
            { bookid: 'FAULT1', thumbnail: 'https://covers.openlibrary.org/b/id/8739184-M.jpg', name: 'The Fault in Our Stars' },
            { bookid: 'KITE1', thumbnail: 'https://covers.openlibrary.org/b/id/8739190-M.jpg', name: 'The Kite Runner' },
            { bookid: 'EDUCATED1', thumbnail: 'https://covers.openlibrary.org/b/id/8739195-M.jpg', name: 'Educated' }
        ],
        friends: [
            {
                email: 'mia@example.com',
                friendSince: new Date('2023-10-10'),
                suggestedBooks: [
                    {
                        bookid: 'FAULT1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739184-M.jpg',
                        name: 'The Fault in Our Stars',
                        author: 'John Green'
                    }
                ]
            },
            {
                email: 'john@example.com',
                friendSince: new Date('2023-10-15'),
                suggestedBooks: [
                    {
                        bookid: 'SHERLOCK1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739174-M.jpg',
                        name: 'The Adventures of Sherlock Holmes',
                        author: 'Arthur Conan Doyle'
                    }
                ]
            }
        ]
    },
    {
        name: 'Selena',
        email: 'selena@example.com',
        bio: 'Romance and fantasy reader who loves escapist fiction and happy endings.',
        password: 'demo123',
        reviews: [
            {
                bookid: 'HP1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739161-M.jpg',
                name: "Harry Potter and the Philosopher's Stone",
                rating: 5,
                review: 'Pure magic! Could read this series forever.',
                created: new Date('2024-01-15')
            },
            {
                bookid: 'PRIDE1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739164-M.jpg',
                name: 'Pride and Prejudice',
                rating: 5,
                review: 'The perfect romance! Elizabeth and Darcy forever.',
                created: new Date('2024-01-20')
            },
            {
                bookid: 'NARNIA1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739175-M.jpg',
                name: 'The Lion, the Witch and the Wardrobe',
                rating: 4,
                review: 'Wonderful fantasy world with great characters.',
                created: new Date('2024-01-08')
            }
        ],
        saved: [
            { bookid: 'HP1', thumbnail: 'https://covers.openlibrary.org/b/id/8739161-M.jpg', name: "Harry Potter and the Philosopher's Stone" },
            { bookid: 'PRIDE1', thumbnail: 'https://covers.openlibrary.org/b/id/8739164-M.jpg', name: 'Pride and Prejudice' },
            { bookid: 'NARNIA1', thumbnail: 'https://covers.openlibrary.org/b/id/8739175-M.jpg', name: 'The Lion, the Witch and the Wardrobe' }
        ],
        friends: [
            {
                email: 'mia@example.com',
                friendSince: new Date('2023-07-20'),
                suggestedBooks: [
                    {
                        bookid: 'BECOMING1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739196-M.jpg',
                        name: 'Becoming',
                        author: 'Michelle Obama'
                    }
                ]
            },
            {
                email: 'henry@example.com',
                friendSince: new Date('2023-06-10'),
                suggestedBooks: [
                    {
                        bookid: 'QUIET1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739198-M.jpg',
                        name: 'Quiet',
                        author: 'Susan Cain'
                    }
                ]
            }
        ]
    },
    {
        name: 'Henry',
        email: 'henry@example.com',
        bio: 'Non-fiction and self-help reader focused on personal development and psychology.',
        password: 'demo123',
        reviews: [
            {
                bookid: 'SAPIENS1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739197-M.jpg',
                name: 'Sapiens',
                rating: 5,
                review: 'Mind-expanding look at human history and evolution.',
                created: new Date('2024-02-25')
            },
            {
                bookid: 'QUIET1',
                thumbnail: 'https://covers.openlibrary.org/b/id/8739198-M.jpg',
                name: 'Quiet',
                rating: 4,
                review: 'Eye-opening book about introversion.',
                created: new Date('2024-01-21')
            }
        ],
        saved: [
            { bookid: 'LOTR1', thumbnail: 'https://covers.openlibrary.org/b/id/8739162-M.jpg', name: 'The Fellowship of the Ring' },
            { bookid: 'SHERLOCK1', thumbnail: 'https://covers.openlibrary.org/b/id/8739174-M.jpg', name: 'The Adventures of Sherlock Holmes' },
            { bookid: 'ORWELL1', thumbnail: 'https://covers.openlibrary.org/b/id/8739179-M.jpg', name: '1984' },
            { bookid: 'KITE1', thumbnail: 'https://covers.openlibrary.org/b/id/8739190-M.jpg', name: 'The Kite Runner' },
            { bookid: 'EDUCATED1', thumbnail: 'https://covers.openlibrary.org/b/id/8739195-M.jpg', name: 'Educated' }
        ],
        friends: [
            {
                email: 'jack@example.com',
                friendSince: new Date('2023-11-05'),
                suggestedBooks: [
                    {
                        bookid: 'DUNE1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8234422-M.jpg',
                        name: 'Dune',
                        author: 'Frank Herbert'
                    }
                ]
            },
            {
                email: 'selena@example.com',
                friendSince: new Date('2023-06-10'),
                suggestedBooks: [
                    {
                        bookid: 'HP1',
                        thumbnail: 'https://covers.openlibrary.org/b/id/8739161-M.jpg',
                        name: "Harry Potter and the Philosopher's Stone",
                        author: 'J.K. Rowling'
                    }
                ]
            }
        ]
    }
];

const seedUsers = async () => {
    try {
        // Connect to MongoDB if not already connected
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(config.mongoUri);
            console.log('📚 Connected to MongoDB for user seeding');
        }

        // Clear existing users
        await User.deleteMany({});
        console.log('🗑️  Cleared existing users');

        // Hash passwords and create users
        const usersWithHashedPasswords = await Promise.all(
            demoUsers.map(async (user) => ({
                ...user,
                passwordHash: await bcrypt.hash(user.password, 10),
                password: undefined // Remove the plain password field
            }))
        );

        // Insert users
        await User.insertMany(usersWithHashedPasswords);
        console.log(`👥 Successfully seeded ${usersWithHashedPasswords.length} users`);

    } catch (error) {
        console.error('❌ Error seeding users:', error);
        throw error;
    } finally {
        if (require.main === module) {
            mongoose.connection.close();
        }
    }
};

if (require.main === module) {
    seedUsers().then(() => {
        console.log('👥 User seeding completed!');
        process.exit(0);
    }).catch((error) => {
        console.error('❌ User seeding failed:', error);
        process.exit(1);
    });
}

module.exports = seedUsers;
