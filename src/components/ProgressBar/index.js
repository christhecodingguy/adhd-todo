import React from 'react';
import PropTypes from 'prop-types';
import './ProgressBar.css';

import { ITEM_TYPES } from '../../const';

export default function ProgressBar({ toDoItems }) {
    const progressItems = toDoItems
        .flatMap(level => Object.values(level))
        .filter((item) => item.itemName.trim() !== '');
    const total = progressItems.length + 1;
    const hasBoss = progressItems.some(item => item.itemType === ITEM_TYPES.BOSS);
    const completed = progressItems.filter(item => item.completed).length + (hasBoss ? 1 : 0);
    const progressText = `${completed} of ${total} units complete`;

    return (
        <fieldset id="progress-bar" data-testid="progress-bar">
            <legend id="progress-label">Progress</legend>
            <div className="progress-summary">{progressText}</div>
            <div
                className="progress-track"
                role="progressbar"
                aria-labelledby="progress-label"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={completed}
                aria-valuetext={progressText}
            >
                {Array.from({ length: total }, (_, index) => (
                    <span
                        key={index}
                        data-testid="progress-point"
                        className={`progress-point${index < completed ? ' completed' : ''}`}
                    />
                ))}
            </div>
        </fieldset>
    );
}

ProgressBar.propTypes = {
    toDoItems: PropTypes.arrayOf(PropTypes.object).isRequired,
};