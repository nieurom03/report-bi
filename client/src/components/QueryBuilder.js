import React, { useState, useEffect } from 'react';

const QueryBuilder = ({ userRole }) => {
  const [selectedTables, setSelectedTables] = useState([]);
  const [tableColumns, setTableColumns] = useState({}); // Store columns for each table
  const [selectedColumns, setSelectedColumns] = useState({}); // Track selected columns per table
  const [joins, setJoins] = useState([]);
  const [filters, setFilters] = useState([]);
  const [sqlQuery, setSqlQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [viewingReport, setViewingReport] = useState(null);

  useEffect(() => {
    // Listen for report view events from TableMenu
    const handleViewReport = (event) => {
      setViewingReport(event.detail);
      setResults(event.detail);
    };

    window.addEventListener('viewReport', handleViewReport);
    return () => window.removeEventListener('viewReport', handleViewReport);
  }, []);

  const fetchTableColumns = async (tableName) => {
    try {
      const response = await fetch(`http://localhost:6001/api/columns/${tableName}`);
      const data = await response.json();
      
      if (data.success) {
        setTableColumns(prev => ({
          ...prev,
          [tableName]: data.columns
        }));
        
        // Select all columns by default
        setSelectedColumns(prev => ({
          ...prev,
          [tableName]: data.columns.map(col => col.name)
        }));
      }
    } catch (err) {
      console.error('Error fetching columns:', err);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    const tableName = e.dataTransfer.getData('tableName');
    
    if (tableName && !selectedTables.includes(tableName)) {
      setSelectedTables([...selectedTables, tableName]);
      await fetchTableColumns(tableName);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const removeTable = (tableToRemove) => {
    setSelectedTables(selectedTables.filter(t => t !== tableToRemove));
    setJoins(joins.filter(j => j.leftTable !== tableToRemove && j.rightTable !== tableToRemove));
    
    // Remove table columns and selections
    const newTableColumns = { ...tableColumns };
    const newSelectedColumns = { ...selectedColumns };
    delete newTableColumns[tableToRemove];
    delete newSelectedColumns[tableToRemove];
    setTableColumns(newTableColumns);
    setSelectedColumns(newSelectedColumns);
  };

  const toggleColumnSelection = (tableName, columnName) => {
    setSelectedColumns(prev => {
      const tableColumns = prev[tableName] || [];
      const isSelected = tableColumns.includes(columnName);
      
      return {
        ...prev,
        [tableName]: isSelected
          ? tableColumns.filter(col => col !== columnName)
          : [...tableColumns, columnName]
      };
    });
  };

  const toggleAllColumns = (tableName) => {
    const allColumns = tableColumns[tableName]?.map(col => col.name) || [];
    const currentSelected = selectedColumns[tableName] || [];
    
    setSelectedColumns(prev => ({
      ...prev,
      [tableName]: currentSelected.length === allColumns.length ? [] : allColumns
    }));
  };

  const addJoin = () => {
    if (selectedTables.length < 2) {
      alert('Cần ít nhất 2 bảng để tạo JOIN');
      return;
    }
    setJoins([...joins, {
      id: Date.now(),
      leftTable: selectedTables[0],
      rightTable: selectedTables[1],
      joinType: 'INNER JOIN',
      leftColumn: '',
      rightColumn: ''
    }]);
  };

  const updateJoin = (id, field, value) => {
    setJoins(joins.map(j => j.id === id ? { ...j, [field]: value } : j));
  };

  const removeJoin = (id) => {
    setJoins(joins.filter(j => j.id !== id));
  };

  const addFilter = () => {
    setFilters([...filters, {
      id: Date.now(),
      table: selectedTables[0] || '',
      column: '',
      operator: '=',
      value: ''
    }]);
  };

  const updateFilter = (id, field, value) => {
    setFilters(filters.map(f => f.id === id ? { ...f, [field]: value } : f));
  };

  const removeFilter = (id) => {
    setFilters(filters.filter(f => f.id !== id));
  };

  const generateSQL = () => {
    if (selectedTables.length === 0) return '';
    
    // Build SELECT clause with selected columns
    let selectClause = [];
    selectedTables.forEach(table => {
      const cols = selectedColumns[table] || [];
      if (cols.length > 0) {
        cols.forEach(col => {
          selectClause.push(`${table}.${col}`);
        });
      }
    });
    
    if (selectClause.length === 0) {
      selectClause = ['*'];
    }
    
    let sql = `SELECT ${selectClause.join(', ')}\nFROM ${selectedTables[0]}`;
    
    joins.forEach(join => {
      if (join.leftColumn && join.rightColumn) {
        sql += `\n${join.joinType} ${join.rightTable} ON ${join.leftTable}.${join.leftColumn} = ${join.rightTable}.${join.rightColumn}`;
      }
    });
    
    if (filters.length > 0) {
      const whereConditions = filters
        .filter(f => f.column && f.value)
        .map(f => `${f.table}.${f.column} ${f.operator} '${f.value}'`)
        .join(' AND ');
      if (whereConditions) {
        sql += `\nWHERE ${whereConditions}`;
      }
    }
    
    return sql;
  };

  const executeQuery = async () => {
    if (userRole === 'viewer') {
      alert('Bạn không có quyền thực thi query. Cần role Developer hoặc Admin.');
      return;
    }

    const query = sqlQuery || generateSQL();
    if (!query.trim()) {
      alert('Vui lòng nhập hoặc tạo câu SQL');
      return;
    }

    setLoading(true);
    setError(null);
    setViewingReport(null);

    try {
      const response = await fetch('http://localhost:6001/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-role': userRole
        },
        body: JSON.stringify({ sql: query })
      });

      const data = await response.json();
      
      if (data.success) {
        setResults(data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Lỗi kết nối server: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Viewer only sees reports
  if (userRole === 'viewer') {
    return (
      <div className="query-builder viewer-mode">
        <div className="viewer-header">
          <h2>📊 Report Viewer</h2>
          <p>Chọn một report từ danh sách bên trái để xem chi tiết</p>
        </div>

        {!results && (
          <div className="empty-viewer">
            <div className="empty-icon">📄</div>
            <h3>Chưa chọn report</h3>
            <p>Vui lòng chọn một report từ danh sách bên trái</p>
          </div>
        )}

        {results && (
          <div className="results-section">
            <div className="results-header">
              <h3>📄 {viewingReport?.fileName || 'Report'}</h3>
              <span className="results-count">{results.count} rows</span>
            </div>
            
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    {results.data[0] && Object.keys(results.data[0]).map(key => (
                      <th key={key}>{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.data.map((row, idx) => (
                    <tr key={idx}>
                      {Object.values(row).map((val, i) => (
                        <td key={i}>{JSON.stringify(val)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Admin/Developer sees full query builder
  return (
    <div className="query-builder">
      <div className="builder-header">
        <h2>🔍 Query Builder</h2>
        <p>Kéo thả bảng, chọn cột, tạo JOIN và filter để xây dựng query</p>
      </div>

      <div className="drop-zone" onDrop={handleDrop} onDragOver={handleDragOver}>
        {selectedTables.length === 0 ? (
          <div className="drop-placeholder">
            <span className="drop-icon">👇</span>
            <p>Kéo thả bảng vào đây từ menu bên trái</p>
          </div>
        ) : (
          <div className="tables-grid">
            {selectedTables.map((table) => (
              <div key={table} className="table-card-expanded">
                <div className="table-card-header">
                  <div className="table-title">
                    <span className="table-icon">📊</span>
                    <span className="table-name">{table}</span>
                  </div>
                  <button className="btn-remove" onClick={() => removeTable(table)}>×</button>
                </div>
                
                <div className="table-columns">
                  <div className="columns-header">
                    <span className="columns-title">Columns</span>
                    <button 
                      className="btn-toggle-all"
                      onClick={() => toggleAllColumns(table)}
                    >
                      {(selectedColumns[table]?.length === tableColumns[table]?.length) ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>
                  
                  <div className="columns-list">
                    {tableColumns[table]?.map(column => (
                      <label key={column.name} className="column-item">
                        <input
                          type="checkbox"
                          checked={selectedColumns[table]?.includes(column.name) || false}
                          onChange={() => toggleColumnSelection(table, column.name)}
                        />
                        <span className="column-name">{column.name}</span>
                        <span className="column-type">{column.type}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedTables.length > 0 && (
        <>
          <div className="joins-section">
            <h3>
              <span>🔗 Joins</span>
              <button onClick={addJoin}>+ Add Join</button>
            </h3>
            {joins.map(join => (
              <div key={join.id} className="join-item">
                <select value={join.leftTable} onChange={(e) => updateJoin(join.id, 'leftTable', e.target.value)}>
                  {selectedTables.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <select value={join.leftColumn} onChange={(e) => updateJoin(join.id, 'leftColumn', e.target.value)}>
                  <option value="">Select column</option>
                  {tableColumns[join.leftTable]?.map(col => (
                    <option key={col.name} value={col.name}>{col.name}</option>
                  ))}
                </select>
                <select value={join.joinType} onChange={(e) => updateJoin(join.id, 'joinType', e.target.value)}>
                  <option>INNER JOIN</option>
                  <option>LEFT JOIN</option>
                  <option>RIGHT JOIN</option>
                  <option>FULL OUTER JOIN</option>
                </select>
                <select value={join.rightTable} onChange={(e) => updateJoin(join.id, 'rightTable', e.target.value)}>
                  {selectedTables.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <select value={join.rightColumn} onChange={(e) => updateJoin(join.id, 'rightColumn', e.target.value)}>
                  <option value="">Select column</option>
                  {tableColumns[join.rightTable]?.map(col => (
                    <option key={col.name} value={col.name}>{col.name}</option>
                  ))}
                </select>
                <button onClick={() => removeJoin(join.id)}>×</button>
              </div>
            ))}
          </div>

          <div className="filters-section">
            <h3>
              <span>🔍 Filters</span>
              <button onClick={addFilter}>+ Add Filter</button>
            </h3>
            {filters.map(filter => (
              <div key={filter.id} className="filter-item">
                <select value={filter.table} onChange={(e) => updateFilter(filter.id, 'table', e.target.value)}>
                  {selectedTables.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <select value={filter.column} onChange={(e) => updateFilter(filter.id, 'column', e.target.value)}>
                  <option value="">Select column</option>
                  {tableColumns[filter.table]?.map(col => (
                    <option key={col.name} value={col.name}>{col.name}</option>
                  ))}
                </select>
                <select value={filter.operator} onChange={(e) => updateFilter(filter.id, 'operator', e.target.value)}>
                  <option>=</option>
                  <option>!=</option>
                  <option>&gt;</option>
                  <option>&lt;</option>
                  <option>&gt;=</option>
                  <option>&lt;=</option>
                  <option>LIKE</option>
                </select>
                <input 
                  placeholder="value" 
                  value={filter.value} 
                  onChange={(e) => updateFilter(filter.id, 'value', e.target.value)} 
                />
                <button onClick={() => removeFilter(filter.id)}>×</button>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="sql-editor">
        <h3>💻 SQL Query</h3>
        <textarea 
          value={sqlQuery || generateSQL()} 
          onChange={(e) => setSqlQuery(e.target.value)}
          placeholder="Nhập câu SQL hoặc dùng Query Builder..."
          rows={8}
        />
        <button onClick={executeQuery} disabled={loading}>
          {loading ? '⏳ Đang thực thi...' : '▶️ Execute Query'}
        </button>
      </div>

      {error && <div className="error">❌ {error}</div>}
      
      {results && (
        <div className="results-section">
          <div className="results-header">
            <h3>✅ Kết quả</h3>
            <span className="results-count">{results.count} rows</span>
          </div>
          {results.savedToFile && (
            <div className="save-notice">
              💾 Đã lưu vào: <strong>{results.savedToFile}</strong>
            </div>
          )}
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {results.data[0] && Object.keys(results.data[0]).map(key => (
                    <th key={key}>{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.data.slice(0, 100).map((row, idx) => (
                  <tr key={idx}>
                    {Object.values(row).map((val, i) => (
                      <td key={i}>{JSON.stringify(val)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {results.data.length > 100 && (
            <div className="results-footer">
              Hiển thị 100/{results.count} rows đầu tiên
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QueryBuilder;
