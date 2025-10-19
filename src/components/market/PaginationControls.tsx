interface PaginationControlsProps {
    currentPage: number;
    setCurrentPage: (page: number | ((prev: number) => number)) => void;
    itemsPerPage: number;
    setItemsPerPage: (perPage: number) => void;
    totalItems: number;
    startIndex: number;
    endIndex: number;
    totalPages: number;
}

export default function PaginationControls({
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    totalItems,
    startIndex,
    endIndex,
    totalPages
}: PaginationControlsProps) {
    const maxPageButtons = 7;
    let startPage = Math.max(1, currentPage - Math.floor(maxPageButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxPageButtons - 1);
    
    if (endPage - startPage < maxPageButtons - 1) {
        startPage = Math.max(1, endPage - maxPageButtons + 1);
    }
    
    const pageNumbers = [];
    for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
    }

    return (
        <div className="bg-gray-900 border-t border-orange-600 px-2 py-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
                <span className="text-orange-300 font-bold">ROWS PER PAGE:</span>
                <select
                    value={itemsPerPage}
                    onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                    }}
                    className="bg-black border border-orange-600 text-orange-300 px-2 py-1 font-bold cursor-pointer hover:bg-gray-800"
                >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                    <option value={totalItems}>ALL</option>
                </select>
                <span className="text-gray-400">
                    SHOWING {startIndex + 1}-{Math.min(endIndex, totalItems)} OF {totalItems}
                </span>
            </div>
            
            <div className="flex items-center gap-1">
                <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className={`px-2 py-1 font-bold ${
                        currentPage === 1
                            ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                            : 'bg-orange-600 text-black hover:bg-orange-500 cursor-pointer'
                    }`}
                >
                    ««
                </button>
                <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className={`px-2 py-1 font-bold ${
                        currentPage === 1
                            ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                            : 'bg-orange-600 text-black hover:bg-orange-500 cursor-pointer'
                    }`}
                >
                    «
                </button>
                
                {startPage > 1 && (
                    <>
                        <button
                            onClick={() => setCurrentPage(1)}
                            className="px-2 py-1 bg-black border border-orange-600 text-orange-300 hover:bg-gray-800 font-bold"
                        >
                            1
                        </button>
                        {startPage > 2 && (
                            <span className="text-orange-300 px-1">...</span>
                        )}
                    </>
                )}
                
                {pageNumbers.map(page => (
                    <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-2 py-1 font-bold ${
                            currentPage === page
                                ? 'bg-orange-500 text-black'
                                : 'bg-black border border-orange-600 text-orange-300 hover:bg-gray-800'
                        }`}
                    >
                        {page}
                    </button>
                ))}
                
                {endPage < totalPages && (
                    <>
                        {endPage < totalPages - 1 && (
                            <span className="text-orange-300 px-1">...</span>
                        )}
                        <button
                            onClick={() => setCurrentPage(totalPages)}
                            className="px-2 py-1 bg-black border border-orange-600 text-orange-300 hover:bg-gray-800 font-bold"
                        >
                            {totalPages}
                        </button>
                    </>
                )}
                
                <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className={`px-2 py-1 font-bold ${
                        currentPage === totalPages
                            ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                            : 'bg-orange-600 text-black hover:bg-orange-500 cursor-pointer'
                    }`}
                >
                    »
                </button>
                <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className={`px-2 py-1 font-bold ${
                        currentPage === totalPages
                            ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                            : 'bg-orange-600 text-black hover:bg-orange-500 cursor-pointer'
                    }`}
                >
                    »»
                </button>
            </div>
        </div>
    );
}