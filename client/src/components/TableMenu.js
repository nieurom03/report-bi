import React, { useState, useEffect } from 'react';

const TableMenu = ({ userRole }) => {
  const [tables, setTables] = useState([]);
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (userRole === 'viewer') {
      // Fetch saved reports for viewer
      fetchReports();
    } else {
      // Fetch tables for admin/developer
      fetchTables();
    }
  }, [userRole]);

  const fetchTables = () => {
    fetch('http://localhost:6001/api/tables')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setTables(data.tables);
        } else {
          setError('Failed to load tables');
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching tables:', err);
        setError('Could not connect to server');
        setLoading(false);
      });
  };

  const fetchReports = () => {
    fetch('http://localhost:6001/api/reports')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setReports(data.reports);
        } else {
          setError('Failed to load reports');
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching reports:', err);
        setError('Could not connect to server');
        setLoading(false);
      });
  };

  const handleDragStart = (e, tableName) => {
    e.dataTransfer.setData('tableName', tableName);
  };

  const handleReportClick = (reportName) => {
    // Viewer clicks on a report to view it
    fetch(`http://localhost:6001/api/reports/${reportName}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          // Trigger event to show report data in main content
          window.dispatchEvent(new CustomEvent('viewReport', { detail: data }));
        }
      })
      .catch((err) => {
        console.error('Error loading report:', err);
      });
  };

  if (loading) return <div className="menu-loading">Loading...</div>;
  if (error) return <div className="menu-error">{error}</div>;

  // Viewer sees reports
  if (userRole === 'viewer') {
    const filteredReports = reports.filter(report => 
      report.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="table-menu">
        <div className="menu-header">
          <h3>📊 Saved Reports</h3>
          <p className="menu-subtitle">{filteredReports.length} reports</p>
        </div>
        
        <input 
          type="text" 
          placeholder="Search reports..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        
        <ul className="table-list">
          {filteredReports.length === 0 ? (
            <li className="empty-state">No reports found</li>
          ) : (
            filteredReports.map((report) => (
              <li
                key={report}
                className="report-item"
                onClick={() => handleReportClick(report)}
              >
                <span className="report-icon">📄</span>
                <div className="report-info">
                  <div className="report-name">{report}</div>
                  <div className="report-date">
                    {new Date(parseInt(report.match(/\d+/)?.[0] || Date.now())).toLocaleDateString()}
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    );
  }

  // Admin/Developer sees tables
  const filteredTables = tables.filter(table => 
    table.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="table-menu">
      <div className="menu-header">
        <h3>📋 Database Tables</h3>
        <p className="menu-subtitle">{filteredTables.length} tables</p>
      </div>
      
      <input 
        type="text" 
        placeholder="Search tables..." 
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="search-input"
      />
      
      <ul className="table-list">
        {filteredTables.length === 0 ? (
          <li className="empty-state">No tables found</li>
        ) : (
          filteredTables.map((table) => (
            <li
              key={table}
              draggable
              onDragStart={(e) => handleDragStart(e, table)}
              className="table-item"
            >
              <span className="table-icon">📊</span>
              <span className="table-name">{table}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
};

export default TableMenu;