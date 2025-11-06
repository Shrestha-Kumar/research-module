import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/admin';
import toast from 'react-hot-toast';
import {
  Settings as SettingsIcon, Save, Database, Bell, Shield, Users,
  Mail, Clock, Download, Trash2, Send, AlertCircle, CheckCircle,
  Activity, RefreshCw, Globe, Lock, Server, HardDrive,GraduationCap
} from 'lucide-react';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('system');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState(null);
  const [users, setUsers] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  
  // Form states
  const [systemForm, setSystemForm] = useState({
    system_name: '',
    system_email: '',
    support_email: '',
    timezone: '',
    maintenance_mode: false,
    maintenance_message: ''
  });
  
  const [notificationForm, setNotificationForm] = useState({
    email_enabled: true,
    sms_enabled: false,
    browser_notifications: true,
    notify_on_submission: true,
    notify_on_approval: true,
    notify_on_rejection: true
  });
  
  const [bulkNotificationForm, setBulkNotificationForm] = useState({
    target_role: 'all',
    title: '',
    message: ''
  });
  
  const [backupSettings, setBackupSettings] = useState({
    auto_backup: true,
    backup_frequency: 'daily',
    last_backup: ''
  });

  // Modals
  const [showBulkNotificationModal, setShowBulkNotificationModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Load data on mount
  useEffect(() => {
    loadSettings();
    if (activeTab === 'users') {
      loadUsers();
    }
    if (activeTab === 'activity') {
      loadActivityLogs();
    }
  }, [activeTab]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await adminService.getSettings();
      setSettings(data);
      
      // Populate forms
      if (data.system) {
        setSystemForm(data.system);
      }
      if (data.notifications) {
        setNotificationForm(data.notifications);
      }
      if (data.backup) {
        setBackupSettings(data.backup);
      }
      
    } catch (error) {
      console.error('Error loading settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const data = await adminService.getAllUsersForSettings();
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load users');
    }
  };

  const loadActivityLogs = async () => {
    try {
      const data = await adminService.getActivityLogs();
      setActivityLogs(data);
    } catch (error) {
      console.error('Error loading activity logs:', error);
      toast.error('Failed to load activity logs');
    }
  };

  const handleSaveSystemSettings = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await adminService.updateSettings({ system: systemForm });
      toast.success('System settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotificationSettings = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await adminService.updateSettings({ notifications: notificationForm });
      toast.success('Notification settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSendBulkNotification = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const result = await adminService.sendBulkNotification(bulkNotificationForm);
      toast.success(`Notification sent to ${result.count} users!`);
      setShowBulkNotificationModal(false);
      setBulkNotificationForm({ target_role: 'all', title: '', message: '' });
    } catch (error) {
      console.error('Error sending notification:', error);
      toast.error('Failed to send notification');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    try {
      setLoading(true);
      const result = await adminService.createBackup();
      toast.success('Backup created successfully!');
      setBackupSettings(prev => ({ ...prev, last_backup: result.backup_time }));
    } catch (error) {
      console.error('Error creating backup:', error);
      toast.error('Failed to create backup');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    
    try {
      setLoading(true);
      await adminService.deleteUser(selectedUser.id);
      toast.success('User deactivated successfully!');
      setShowDeleteConfirm(false);
      setSelectedUser(null);
      loadUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to deactivate user');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'system', label: 'System Settings', icon: <SettingsIcon className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'backup', label: 'Backup & Restore', icon: <Database className="w-4 h-4" /> },
    { id: 'users', label: 'User Management', icon: <Users className="w-4 h-4" /> },
    { id: 'activity', label: 'Activity Logs', icon: <Activity className="w-4 h-4" /> }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <SettingsIcon className="w-7 h-7 text-indigo-600" />
            Settings
          </h1>
          <p className="text-gray-600 mt-1">Manage system configuration and preferences</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* System Settings Tab */}
          {activeTab === 'system' && (
            <form onSubmit={handleSaveSystemSettings} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Globe className="w-4 h-4 inline mr-1" />
                    System Name
                  </label>
                  <input
                    type="text"
                    value={systemForm.system_name}
                    onChange={(e) => setSystemForm({...systemForm, system_name: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="IIT Mandi Research Portal"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" />
                    System Email
                  </label>
                  <input
                    type="email"
                    value={systemForm.system_email}
                    onChange={(e) => setSystemForm({...systemForm, system_email: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="admin@iitmandi.ac.in"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" />
                    Support Email
                  </label>
                  <input
                    type="email"
                    value={systemForm.support_email}
                    onChange={(e) => setSystemForm({...systemForm, support_email: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="support@iitmandi.ac.in"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="w-4 h-4 inline mr-1" />
                    Timezone
                  </label>
                  <select
                    value={systemForm.timezone}
                    onChange={(e) => setSystemForm({...systemForm, timezone: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                  </select>
                </div>
              </div>

              {/* Maintenance Mode */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-yellow-900">Maintenance Mode</h3>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={systemForm.maintenance_mode}
                          onChange={(e) => setSystemForm({...systemForm, maintenance_mode: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-yellow-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-600"></div>
                      </label>
                    </div>
                    <p className="text-sm text-yellow-700 mb-3">
                      Enable this to put the system in maintenance mode. Users will see a maintenance message.
                    </p>
                    {systemForm.maintenance_mode && (
                      <textarea
                        value={systemForm.maintenance_message}
                        onChange={(e) => setSystemForm({...systemForm, maintenance_message: e.target.value})}
                        className="w-full px-3 py-2 border border-yellow-300 rounded-lg text-sm"
                        rows="2"
                        placeholder="System is under maintenance. We'll be back soon!"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Save className="w-4 h-4" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveNotificationSettings} className="space-y-6">
                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Notification Channels</h3>
                  
                  {[
                    { key: 'email_enabled', label: 'Email Notifications', desc: 'Send notifications via email' },
                    { key: 'sms_enabled', label: 'SMS Notifications', desc: 'Send notifications via SMS' },
                    { key: 'browser_notifications', label: 'Browser Notifications', desc: 'Show in-app notifications' }
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-0">
                      <div>
                        <p className="font-medium text-gray-900">{item.label}</p>
                        <p className="text-sm text-gray-500">{item.desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationForm[item.key]}
                          onChange={(e) => setNotificationForm({...notificationForm, [item.key]: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                      </label>
                    </div>
                  ))}
                </div>

                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Notification Triggers</h3>
                  
                  {[
                    { key: 'notify_on_submission', label: 'Notify on Submission', desc: 'When a scholar submits a report' },
                    { key: 'notify_on_approval', label: 'Notify on Approval', desc: 'When a submission is approved' },
                    { key: 'notify_on_rejection', label: 'Notify on Rejection', desc: 'When a submission is rejected' }
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-0">
                      <div>
                        <p className="font-medium text-gray-900">{item.label}</p>
                        <p className="text-sm text-gray-500">{item.desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationForm[item.key]}
                          onChange={(e) => setNotificationForm({...notificationForm, [item.key]: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                      </label>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>

              {/* Send Bulk Notification */}
              <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-6 border border-indigo-200">
                <div className="flex items-start gap-3 mb-4">
                  <Send className="w-6 h-6 text-indigo-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Send Bulk Notification</h3>
                    <p className="text-sm text-gray-600 mt-1">Send a notification to all users or specific roles</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowBulkNotificationModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  Compose Notification
                </button>
              </div>
            </div>
          )}

          {/* Backup & Restore Tab */}
          {activeTab === 'backup' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Auto Backup</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {backupSettings.auto_backup ? 'Enabled' : 'Disabled'}
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={backupSettings.auto_backup}
                      onChange={(e) => setBackupSettings({...backupSettings, auto_backup: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    <span className="ml-3 text-sm font-medium text-gray-700">Toggle Auto Backup</span>
                  </label>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <RefreshCw className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Frequency</p>
                      <p className="text-2xl font-bold text-gray-900 capitalize">{backupSettings.backup_frequency}</p>
                    </div>
                  </div>
                  <select
                    value={backupSettings.backup_frequency}
                    onChange={(e) => setBackupSettings({...backupSettings, backup_frequency: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-6 border border-purple-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <Clock className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Last Backup</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {backupSettings.last_backup ? new Date(backupSettings.last_backup).toLocaleString() : 'Never'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Manual Backup */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <Database className="w-6 h-6 text-indigo-600" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Manual Backup</h3>
                      <p className="text-sm text-gray-600 mt-1">Create a backup of the database immediately</p>
                    </div>
                  </div>
                  <button
                    onClick={handleCreateBackup}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    {loading ? 'Creating...' : 'Create Backup'}
                  </button>
                </div>
              </div>

              {/* Backup History */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Backup History</h3>
                <div className="space-y-3">
                  {[
                    { date: '2024-11-06 10:30:00', size: '245 MB', status: 'success' },
                    { date: '2024-11-05 10:30:00', size: '243 MB', status: 'success' },
                    { date: '2024-11-04 10:30:00', size: '241 MB', status: 'success' }
                  ].map((backup, idx) => (
                    <div key={idx} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                      <div className="flex items-center gap-3">
                        <HardDrive className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-900">backup_{backup.date.replace(/[: ]/g, '_')}.sql</p>
                          <p className="text-sm text-gray-500">{backup.date} • {backup.size}</p>
                        </div>
                      </div>
                      <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                        <Download className="w-4 h-4" />
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* User Management Tab */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="text-sm text-blue-600 mb-1">Total Users</p>
                  <p className="text-2xl font-bold text-blue-900">{users.length}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <p className="text-sm text-green-600 mb-1">Active Users</p>
                  <p className="text-2xl font-bold text-green-900">{users.filter(u => u.is_active).length}</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                  <p className="text-sm text-purple-600 mb-1">Scholars</p>
                  <p className="text-2xl font-bold text-purple-900">{users.filter(u => u.role === 'scholar').length}</p>
                </div>
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <p className="text-sm text-orange-600 mb-1">Guides</p>
                  <p className="text-2xl font-bold text-orange-900">{users.filter(u => u.role === 'guide').length}</p>
                </div>
              </div>

              {/* Users Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {users.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="font-medium text-gray-900">{user.full_name}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              user.role === 'admin' ? 'bg-red-100 text-red-800' :
                              user.role === 'guide' ? 'bg-purple-100 text-purple-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {user.department}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              user.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {user.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setShowDeleteConfirm(true);
                              }}
                              disabled={user.role === 'admin'}
                              className="text-red-600 hover:text-red-900 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Activity Logs Tab */}
          {activeTab === 'activity' && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900">Recent Activity</h3>
                  <p className="text-sm text-gray-500 mt-1">System-wide activity logs</p>
                </div>
                <div className="divide-y divide-gray-200">
                  {activityLogs.map((log) => (
                    <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          log.role === 'scholar' ? 'bg-blue-100' : 'bg-purple-100'
                        }`}>
                          {log.role === 'scholar' ? 
                            <GraduationCap className="w-5 h-5 text-blue-600" /> :
                            <Users className="w-5 h-5 text-purple-600" />
                          }
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{log.action}</p>
                          <p className="text-sm text-gray-600 mt-1">{log.description}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bulk Notification Modal */}
      {showBulkNotificationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Send className="w-5 h-5 text-indigo-600" />
              Send Bulk Notification
            </h2>
            <form onSubmit={handleSendBulkNotification} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target Audience</label>
                <select
                  value={bulkNotificationForm.target_role}
                  onChange={(e) => setBulkNotificationForm({...bulkNotificationForm, target_role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  <option value="all">All Users</option>
                  <option value="scholar">Scholars Only</option>
                  <option value="guide">Guides Only</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={bulkNotificationForm.title}
                  onChange={(e) => setBulkNotificationForm({...bulkNotificationForm, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="Important Announcement"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  value={bulkNotificationForm.message}
                  onChange={(e) => setBulkNotificationForm({...bulkNotificationForm, message: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  rows="5"
                  placeholder="Type your message here..."
                  required
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowBulkNotificationModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  {loading ? 'Sending...' : 'Send Notification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4 text-red-600">Confirm Deactivation</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to deactivate <strong>{selectedUser?.full_name}</strong>? 
              This will prevent them from logging in.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedUser(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteUser}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? 'Deactivating...' : 'Deactivate User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}