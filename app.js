let table;
let stockData = [];

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    loadStockData();
});

function loadStockData() {
    // Simulate loading delay
    setTimeout(() => {
        fetch('stocks.json')
            .then(response => response.json())
            .then(data => {
                stockData = data;
                initTable(data);
                hideSkeleton();
                setupEventListeners();
            })
            .catch(error => {
                console.error('Error loading stock data:', error);
                hideSkeleton();
            });
    }, 2500);
}

function initTable(data) {
    table = new Tabulator("#stockTable", {
        data: data,
        layout: "fitColumns",
        responsiveLayout: "collapse",
        selectable: true,
        columns: [
            {
                title: "Symbol",
                field: "symbol",
                width: 120,
                sorter: "string",
                formatter: function(cell) {
                    return `<div class="symbol-cell">${cell.getValue()}</div>`;
                }
            },
            {
                title: "Company Name",
                field: "name",
                widthGrow: 2,
                sorter: "string",
                formatter: function(cell) {
                    return `<div class="name-cell">${cell.getValue()}</div>`;
                }
            },
            {
                title: "LTP",
                field: "ltp",
                width: 130,
                sorter: "number",
                formatter: function(cell) {
                    const value = cell.getValue();
                    return `<div class="price-cell">₹${value.toFixed(2)}</div>`;
                }
            },
            {
                title: "Change",
                field: "change",
                width: 120,
                sorter: "number",
                formatter: function(cell) {
                    const value = cell.getValue();
                    const isPositive = value >= 0;
                    const arrow = isPositive ? '▲' : '▼';
                    const className = isPositive ? 'change-positive' : 'change-negative';
                    return `<div class="${className}">${arrow} ${Math.abs(value).toFixed(2)}</div>`;
                }
            },
            {
                title: "Change %",
                field: "percentChange",
                width: 130,
                sorter: "number",
                formatter: function(cell) {
                    const value = cell.getValue();
                    const isPositive = value >= 0;
                    const className = isPositive ? 'percent-positive' : 'percent-negative';
                    return `<span class="${className}">${isPositive ? '+' : ''}${value.toFixed(2)}%</span>`;
                }
            },
            {
                title: "Day High",
                field: "dayHigh",
                width: 130,
                sorter: "number",
                formatter: function(cell) {
                    const value = cell.getValue();
                    return `<div class="high-cell">₹${value.toFixed(2)}</div>`;
                }
            },
            {
                title: "Day Low",
                field: "dayLow",
                width: 130,
                sorter: "number",
                formatter: function(cell) {
                    const value = cell.getValue();
                    return `<div class="low-cell">₹${value.toFixed(2)}</div>`;
                }
            }
        ],
        initialSort: [
            {column: "symbol", dir: "asc"}
        ]
    });
}

function hideSkeleton() {
    const skeleton = document.getElementById('skeleton');
    const tableElement = document.getElementById('stockTable');
    
    skeleton.style.opacity = '0';
    setTimeout(() => {
        skeleton.style.display = 'none';
        tableElement.style.display = 'block';
    }, 300);
}

function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredData = stockData.filter(stock => 
            stock.symbol.toLowerCase().includes(searchTerm) || 
            stock.name.toLowerCase().includes(searchTerm)
        );
        table.setData(filteredData);
    });

    // View toggle buttons
    const toggleButtons = document.querySelectorAll('.toggle-btn');
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            toggleButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const view = btn.getAttribute('data-view');
            filterByView(view);
        });
    });
}

function filterByView(view) {
    let filteredData;
    
    switch(view) {
        case 'gainers':
            filteredData = stockData.filter(stock => stock.change > 0);
            break;
        case 'losers':
            filteredData = stockData.filter(stock => stock.change < 0);
            break;
        default:
            filteredData = stockData;
    }
    
    table.setData(filteredData);
}