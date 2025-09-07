class SearchEngine {
    constructor() {
        this.articles = [];
    }

    // Calculate relevance score for an article based on query
    calculateRelevance(article, query) {
        const title = (article.title || '').toLowerCase();
        const description = (article.description || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const category = (article.kategori || '').toLowerCase();
        const queryLower = query.toLowerCase();

        let score = 0;

        // Exact match in title gets highest score
        if (title.includes(queryLower)) {
            score += 100;
            if (title.startsWith(queryLower)) score += 50; // Title starts with query
        }

        // Partial match in title
        if (title.split(' ').some(word => word.includes(queryLower))) {
            score += 30;
        }

        // Match in description
        if (description.includes(queryLower)) {
            score += 20;
        }

        // Match in content
        if (content.includes(queryLower)) {
            score += 10;
        }

        // Match in category
        if (category.includes(queryLower)) {
            score += 15;
        }

        // Boost recent articles
        const articleDate = new Date(article.created_at || article.date || '2000-01-01');
        const daysSincePublished = (Date.now() - articleDate.getTime()) / (1000 * 60 * 60 * 24);
        if (daysSincePublished <= 7) score += 10; // Boost articles from last week
        if (daysSincePublished <= 1) score += 5;  // Boost articles from today

        return score;
    }

    // Generate search suggestions when no results found
    generateSuggestions(query, allArticles) {
        const suggestions = [];
        const queryLower = query.toLowerCase();

        // Get all unique words from titles and categories
        const allWords = new Set();
        allArticles.forEach(article => {
            const titleWords = (article.title || '').toLowerCase().split(/\s+/);
            const categoryWords = (article.kategori || '').toLowerCase().split(/\s+/);
            [...titleWords, ...categoryWords].forEach(word => {
                if (word.length > 2) allWords.add(word);
            });
        });

        // Find similar words using Levenshtein distance approximation
        Array.from(allWords).forEach(word => {
            if (this.levenshteinDistance(queryLower, word) <= 2 && word !== queryLower) {
                suggestions.push(word);
            }
        });

        // Also suggest popular categories
        const categories = [...new Set(allArticles.map(a => a.kategori).filter(k => k))];
        categories.forEach(category => {
            if (category.toLowerCase().includes(queryLower) && !suggestions.includes(category)) {
                suggestions.push(category);
            }
        });

        return suggestions.slice(0, 5); // Return top 5 suggestions
    }

    // Simple Levenshtein distance for suggestions
    levenshteinDistance(str1, str2) {
        const matrix = [];
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        return matrix[str2.length][str1.length];
    }

    // Main search function
    search(query, articles) {
        if (!query || query.trim().length === 0) {
            return { results: [], suggestions: [], totalResults: 0 };
        }

        const queryLower = query.toLowerCase();
        const scoredArticles = articles.map(article => ({
            ...article,
            searchScore: this.calculateRelevance(article, query)
        }));

        // Filter articles with score > 0 and sort by relevance
        const results = scoredArticles
            .filter(article => article.searchScore > 0)
            .sort((a, b) => b.searchScore - a.searchScore);

        // Generate suggestions if no results
        let suggestions = [];
        if (results.length === 0) {
            suggestions = this.generateSuggestions(query, articles);
        }

        return {
            results: results,
            suggestions: suggestions,
            totalResults: results.length
        };
    }
}

module.exports = SearchEngine;
