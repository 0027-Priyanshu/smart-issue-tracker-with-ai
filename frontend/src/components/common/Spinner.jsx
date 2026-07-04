import React from 'react';

const Spinner = () => {
    return (
        <div className="flex justify-center items-center w-full h-full p-4">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-primary"></div>
        </div>
    );
};

export default Spinner;